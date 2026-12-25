import { NextRequest, NextResponse } from 'next/server';
import { answerRoom, closeRoom, createRoom, joinRoom, pollRoom } from '@/lib/server/share-rooms';
import { MAX_SDP_LENGTH, normaliseCode } from '@/lib/share/protocol';

export const dynamic = 'force-dynamic';

/**
 * Pairing for device-to-device file sharing (WebRTC signalling). It passes one
 * connection offer and one answer between two browsers. No file data comes here.
 */

const WINDOW_MS = 10 * 60 * 1000;
/** New codes and join attempts per network. Generous, because offices and schools share one address. */
const MAX_ATTEMPTS = 60;
const attempts = new Map<string, number[]>();

function tooMany(ip: string): boolean {
  const now = Date.now();
  if (attempts.size > 5000) {
    attempts.forEach((times, key) => {
      if (now - times[times.length - 1] > WINDOW_MS) attempts.delete(key);
    });
  }
  const recent = (attempts.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_ATTEMPTS) return true;
  attempts.set(ip, [...recent, now]);
  return false;
}

const reply = (body: object, status = 200) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const fail = (error: string, status: number) => reply({ error }, status);

const isSdp = (v: unknown): v is string => typeof v === 'string' && v.startsWith('v=0') && v.length <= MAX_SDP_LENGTH;

export async function POST(req: NextRequest) {
  try {
    const raw = await req.text();
    if (raw.length > MAX_SDP_LENGTH * 2) return fail('Request too large.', 413);
    let body: Record<string, unknown>;
    try {
      body = Object(JSON.parse(raw));
    } catch {
      return fail('Invalid request.', 400);
    }
    const { action, token, sdp } = body;

    if (action === 'create' || action === 'join') {
      const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown';
      if (tooMany(ip)) return fail('Too many attempts from your network. Please wait a few minutes and try again.', 429);
    }
    if (action === 'create') return reply(await createRoom());

    const code = typeof body.code === 'string' ? normaliseCode(body.code) : null;
    if (!code) return fail('Invalid code.', 400);

    if (action === 'join') {
      if (!isSdp(sdp)) return fail('Invalid request.', 400);
      const guest = await joinRoom(code, sdp);
      return guest
        ? reply({ token: guest })
        : fail('This code does not work. It may be mistyped, expired or already used. Ask for a new one.', 404);
    }

    if (typeof token !== 'string' || !token) return fail('Invalid request.', 400);
    if (action === 'answer') {
      if (!isSdp(sdp)) return fail('Invalid request.', 400);
      return (await answerRoom(code, token, sdp)) ? reply({ ok: true }) : fail('This code has expired.', 404);
    }
    if (action === 'poll') {
      const state = await pollRoom(code, token);
      return state ? reply(state) : fail('This code has expired.', 404);
    }
    if (action === 'close') {
      await closeRoom(code, token);
      return reply({ ok: true });
    }
    return fail('Invalid request.', 400);
  } catch (err) {
    console.error('[ShareAPI]', (err as Error).message);
    return fail('Pairing is not available right now. Please try again later.', 503);
  }
}
