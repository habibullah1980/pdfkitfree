import { randomBytes, randomInt } from 'crypto';
import type { QueryFn } from './app-state-store';
import { executeNeonQuery, isNeonConfigured } from './neon-db';
import { CODE_ALPHABET, CODE_LENGTH, CODE_TTL_MS } from '@/lib/share/protocol';

/**
 * Pairing "rooms" for device-to-device file sharing. A room only holds the
 * WebRTC connection details (SDP) two browsers need to find each other. Files
 * and file names never reach the server. Rooms are deleted when the devices
 * connect; unused ones expire and are removed when the next code is made.
 */
export interface ShareRoom {
  code: string;
  hostToken: string;
  guestToken: string | null;
  offer: string | null;
  answer: string | null;
}

export interface ShareRoomStore {
  /** False when the code is already taken. */
  insert(code: string, hostToken: string, expiresAt: Date): Promise<boolean>;
  /** Claims the room for one guest. False when it does not exist, expired or already has a guest. */
  claim(code: string, guestToken: string, offer: string, minExpiresAt: Date): Promise<boolean>;
  /** The unexpired room, or null. */
  get(code: string): Promise<ShareRoom | null>;
  setAnswer(code: string, hostToken: string, answer: string): Promise<boolean>;
  remove(code: string, token: string): Promise<void>;
  removeExpired(): Promise<void>;
}

export function createPostgresRoomStore(query: QueryFn): ShareRoomStore {
  let ready: Promise<unknown> | null = null;
  const run: QueryFn = async (sql, params) => {
    ready ??= query(
      `CREATE TABLE IF NOT EXISTS share_rooms (
         code TEXT PRIMARY KEY,
         host_token TEXT NOT NULL,
         guest_token TEXT,
         offer TEXT,
         answer TEXT,
         expires_at TIMESTAMPTZ NOT NULL
       )`
    ).catch((err) => {
      ready = null;
      throw err;
    });
    await ready;
    return query(sql, params);
  };

  return {
    async insert(code, hostToken, expiresAt) {
      const rows = await run(
        `INSERT INTO share_rooms (code, host_token, expires_at) VALUES ($1, $2, $3)
         ON CONFLICT (code) DO NOTHING RETURNING code`,
        [code, hostToken, expiresAt.toISOString()]
      );
      return rows.length > 0;
    },
    async claim(code, guestToken, offer, minExpiresAt) {
      const rows = await run(
        `UPDATE share_rooms SET guest_token = $2, offer = $3, expires_at = GREATEST(expires_at, $4::timestamptz)
         WHERE code = $1 AND guest_token IS NULL AND expires_at > NOW() RETURNING code`,
        [code, guestToken, offer, minExpiresAt.toISOString()]
      );
      return rows.length > 0;
    },
    async get(code) {
      const [r] = await run(
        'SELECT host_token, guest_token, offer, answer FROM share_rooms WHERE code = $1 AND expires_at > NOW()',
        [code]
      );
      if (!r) return null;
      return {
        code,
        hostToken: r.host_token as string,
        guestToken: r.guest_token as string | null,
        offer: r.offer as string | null,
        answer: r.answer as string | null,
      };
    },
    async setAnswer(code, hostToken, answer) {
      const rows = await run(
        `UPDATE share_rooms SET answer = $3
         WHERE code = $1 AND host_token = $2 AND offer IS NOT NULL AND expires_at > NOW() RETURNING code`,
        [code, hostToken, answer]
      );
      return rows.length > 0;
    },
    async remove(code, token) {
      await run('DELETE FROM share_rooms WHERE code = $1 AND (host_token = $2 OR guest_token = $2)', [code, token]);
    },
    async removeExpired() {
      await run('DELETE FROM share_rooms WHERE expires_at <= NOW()');
    },
  };
}

/** For local development without a database. One process only. */
export function createMemoryRoomStore(): ShareRoomStore {
  const rooms = new Map<string, ShareRoom & { expiresAt: number }>();
  const live = (code: string) => {
    const room = rooms.get(code);
    return room && room.expiresAt > Date.now() ? room : null;
  };
  return {
    async insert(code, hostToken, expiresAt) {
      if (rooms.has(code)) return false;
      rooms.set(code, { code, hostToken, guestToken: null, offer: null, answer: null, expiresAt: expiresAt.getTime() });
      return true;
    },
    async claim(code, guestToken, offer, minExpiresAt) {
      const room = live(code);
      if (!room || room.guestToken) return false;
      Object.assign(room, { guestToken, offer, expiresAt: Math.max(room.expiresAt, minExpiresAt.getTime()) });
      return true;
    },
    async get(code) {
      return live(code);
    },
    async setAnswer(code, hostToken, answer) {
      const room = live(code);
      if (!room || room.hostToken !== hostToken || !room.offer) return false;
      room.answer = answer;
      return true;
    },
    async remove(code, token) {
      const room = rooms.get(code);
      if (room && (room.hostToken === token || room.guestToken === token)) rooms.delete(code);
    },
    async removeExpired() {
      rooms.forEach((room, code) => {
        if (room.expiresAt <= Date.now()) rooms.delete(code);
      });
    },
  };
}

// On globalThis because `next dev` reloads modules between requests.
const holder = globalThis as unknown as { __shareRoomStore?: ShareRoomStore };

export function setRoomStoreForTests(store: ShareRoomStore | undefined) {
  holder.__shareRoomStore = store;
}

export function getRoomStore(): ShareRoomStore {
  if (!holder.__shareRoomStore) {
    if (isNeonConfigured()) {
      holder.__shareRoomStore = createPostgresRoomStore((sql, params) =>
        executeNeonQuery<Record<string, unknown>>(sql, (params || []) as (string | number | boolean | null)[])
      );
    } else if (process.env.NODE_ENV === 'production') {
      // Serverless instances do not share memory, so pairing would fail at random.
      throw new Error('DATABASE_URL is not set, so devices cannot be paired.');
    } else {
      holder.__shareRoomStore = createMemoryRoomStore();
    }
  }
  return holder.__shareRoomStore;
}

const newToken = () => randomBytes(24).toString('base64url');
const newCode = () => Array.from({ length: CODE_LENGTH }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('');

export async function createRoom(): Promise<{ code: string; token: string; expiresAt: number }> {
  const store = getRoomStore();
  await store.removeExpired();
  const token = newToken();
  const expiresAt = new Date(Date.now() + CODE_TTL_MS);
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = newCode();
    if (await store.insert(code, token, expiresAt)) return { code, token, expiresAt: expiresAt.getTime() };
  }
  throw new Error('No free pairing code found.');
}

/** Returns the guest's token, or null when the code cannot be used. */
export async function joinRoom(code: string, offer: string): Promise<string | null> {
  const token = newToken();
  // A code used in its last seconds still gets time to finish connecting.
  const ok = await getRoomStore().claim(code, token, offer, new Date(Date.now() + 2 * 60 * 1000));
  return ok ? token : null;
}

export const answerRoom = (code: string, token: string, answer: string) => getRoomStore().setAnswer(code, token, answer);

/** What the other side has posted so far. Null when the room is gone or the token is wrong. */
export async function pollRoom(code: string, token: string): Promise<{ sdp: string | null } | null> {
  const room = await getRoomStore().get(code);
  if (!room) return null;
  if (token === room.hostToken) return { sdp: room.offer };
  if (token === room.guestToken) return { sdp: room.answer };
  return null;
}

export const closeRoom = (code: string, token: string) => getRoomStore().remove(code, token);
