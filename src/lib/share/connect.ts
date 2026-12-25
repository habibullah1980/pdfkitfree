import { CODE_TTL_MS, normaliseCode } from './protocol';

/**
 * Opens a direct WebRTC data channel between two browsers. The server only
 * passes the connection details; the channel itself is browser to browser.
 *
 * The guest makes the offer after entering the code, so both sides collect
 * network addresses seconds before they are used, not minutes.
 */

/** STUN tells a browser its public address. It does not carry any file data. There is no TURN relay. */
const ICE_SERVERS: RTCIceServer[] = [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }];
const GATHER_MS = 3000;
const CONNECT_MS = 30_000;

export class ShareError extends Error {}

/** `signal.reason` and `throwIfAborted` are missing in Safari 14. */
class Cancelled extends Error {}
function check(signal?: AbortSignal) {
  if (signal?.aborted) throw new Cancelled('Cancelled');
}

export const BLOCKED_MESSAGE =
  'The two devices could not reach each other. This happens on some office, school, hotel and mobile networks. Put both devices on the same Wi-Fi, or turn on a phone hotspot and connect the other device to it, then try again.';

export interface Connection {
  pc: RTCPeerConnection;
  channel: RTCDataChannel;
}

async function call<T>(body: object, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch('/api/share', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
  } catch (err) {
    check(signal);
    throw err;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ShareError(data.error || 'Pairing is not available right now. Please try again later.');
  return data as T;
}

const OFFLINE = 'We could not reach the site to pair your devices. Check your internet connection and try again.';

/** For single requests: network failures become a readable message. */
async function request<T>(body: object, signal: AbortSignal): Promise<T> {
  try {
    return await call<T>(body, signal);
  } catch (err) {
    check(signal);
    throw err instanceof ShareError ? err : new ShareError(OFFLINE);
  }
}

const closeRoom = (code: string, token: string) => void call({ action: 'close', code, token }).catch(() => undefined);

function wait(ms: number, signal: AbortSignal): Promise<void> {
  check(signal);
  return new Promise((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      reject(new Cancelled('Cancelled'));
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', stop);
      resolve();
    }, ms);
    signal.addEventListener('abort', stop, { once: true });
  });
}

/** Asks the server until the other side has posted its details. */
async function waitForSdp(code: string, token: string, until: number, expired: string, signal: AbortSignal): Promise<string> {
  const start = Date.now();
  while (Date.now() < until) {
    try {
      const { sdp } = await call<{ sdp: string | null }>({ action: 'poll', code, token }, signal);
      if (sdp) return sdp;
    } catch (err) {
      check(signal);
      if (err instanceof ShareError) throw new ShareError(expired);
      // A dropped request (for example a phone changing networks) is retried.
    }
    await wait(Date.now() - start < 60_000 ? 1200 : 3000, signal);
  }
  throw new ShareError(expired);
}

/** Sets the local description and waits until the browser has collected its network addresses. */
async function gather(pc: RTCPeerConnection, description: RTCSessionDescriptionInit): Promise<string> {
  await pc.setLocalDescription(description);
  if (pc.iceGatheringState !== 'complete') {
    await new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, GATHER_MS);
      pc.addEventListener('icegatheringstatechange', () => {
        if (pc.iceGatheringState !== 'complete') return;
        clearTimeout(timer);
        resolve();
      });
    });
  }
  return pc.localDescription!.sdp;
}

function opened(pc: RTCPeerConnection, channel: Promise<RTCDataChannel>, signal: AbortSignal): Promise<RTCDataChannel> {
  return new Promise((resolve, reject) => {
    const blocked = () => reject(new ShareError(BLOCKED_MESSAGE));
    const timer = setTimeout(blocked, CONNECT_MS);
    signal.addEventListener('abort', () => reject(new Cancelled('Cancelled')), { once: true });
    pc.addEventListener('connectionstatechange', () => {
      if (pc.connectionState === 'failed') blocked();
    });
    void channel.then((c) => {
      const ok = () => {
        clearTimeout(timer);
        resolve(c);
      };
      if (c.readyState === 'open') ok();
      else c.addEventListener('open', ok, { once: true });
    });
  });
}

function newPeer(): RTCPeerConnection {
  if (typeof RTCPeerConnection === 'undefined') {
    throw new ShareError('This browser cannot connect to other devices directly. Try a current version of Chrome, Edge, Firefox or Safari.');
  }
  return new RTCPeerConnection({ iceServers: ICE_SERVERS });
}

/** Makes a code and waits for the other device. */
export async function hostConnection(
  on: { code: (code: string, expiresAt: number) => void; connecting: () => void },
  signal: AbortSignal
): Promise<Connection> {
  newPeer().close(); // Unsupported browsers find out before a code is shared.
  const { code, token } = await request<{ code: string; token: string }>({ action: 'create' }, signal);
  // Counted on this device's own clock, which may differ from the server's.
  const expiresAt = Date.now() + CODE_TTL_MS;
  let pc: RTCPeerConnection | null = null;
  try {
    on.code(code, expiresAt);
    const offer = await waitForSdp(code, token, expiresAt, 'This code has expired. Make a new one to try again.', signal);
    on.connecting();
    pc = newPeer();
    const incoming = new Promise<RTCDataChannel>((resolve) => {
      pc!.ondatachannel = (e) => {
        e.channel.binaryType = 'arraybuffer';
        resolve(e.channel);
      };
    });
    await pc.setRemoteDescription({ type: 'offer', sdp: offer });
    const sdp = await gather(pc, await pc.createAnswer());
    const ready = opened(pc, incoming, signal);
    ready.catch(() => undefined); // Also awaited below; avoids an unhandled rejection if the post fails first.
    await request({ action: 'answer', code, token, sdp }, signal);
    return { pc, channel: await ready };
  } catch (err) {
    pc?.close();
    throw err;
  } finally {
    closeRoom(code, token);
  }
}

/** Connects to a device that shows a code. */
export async function joinConnection(input: string, signal: AbortSignal): Promise<Connection> {
  const code = normaliseCode(input);
  if (!code) throw new ShareError('Enter the 6 letters and numbers shown on the other device.');
  const pc = newPeer();
  let token: string | null = null;
  try {
    const channel = pc.createDataChannel('files');
    channel.binaryType = 'arraybuffer';
    const sdp = await gather(pc, await pc.createOffer());
    check(signal);
    ({ token } = await request<{ token: string }>({ action: 'join', code, sdp }, signal));
    const answer = await waitForSdp(
      code,
      token,
      Date.now() + CONNECT_MS,
      'The other device did not answer. Check that its page is still open, then ask for a new code.',
      signal
    );
    const ready = opened(pc, Promise.resolve(channel), signal);
    ready.catch(() => undefined);
    await pc.setRemoteDescription({ type: 'answer', sdp: answer });
    return { pc, channel: await ready };
  } catch (err) {
    pc.close();
    if (token) closeRoom(code, token);
    throw err;
  }
}
