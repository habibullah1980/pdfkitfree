import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import { PGlite } from '@electric-sql/pglite';
import { POST } from '../src/app/api/share/route';
import { createMemoryRoomStore, createPostgresRoomStore, setRoomStoreForTests, type ShareRoomStore } from '../src/lib/server/share-rooms';
import { CODE_ALPHABET, MAX_FILES, normaliseCode, numberedName, parseOffer, safeFileName, safeMimeType } from '../src/lib/share/protocol';

let ip = 1;
async function api(body: unknown, from = `198.51.100.${ip}`) {
  const res = await POST(
    new NextRequest('http://localhost/api/share', {
      method: 'POST',
      headers: { 'x-forwarded-for': from },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    })
  );
  return { status: res.status, body: await res.json() };
}

const OFFER = 'v=0\r\noffer';
const ANSWER = 'v=0\r\nanswer';

async function pairing(name: string, store: ShareRoomStore, expire: (code: string) => Promise<void>) {
  setRoomStoreForTests(store);
  ip++;
  const { body: host } = await api({ action: 'create' });
  assert.equal(normaliseCode(host.code), host.code, 'code uses the agreed letters');
  assert.deepEqual((await api({ action: 'poll', code: host.code, token: host.token })).body, { sdp: null });

  // An answer cannot come before an offer.
  assert.equal((await api({ action: 'answer', code: host.code, token: host.token, sdp: ANSWER })).status, 404);

  // Codes work in lower case and with a space, and only for the first guest.
  const typed = `${host.code.slice(0, 3)} ${host.code.slice(3)}`.toLowerCase();
  const joins = await Promise.all([1, 2, 3].map(() => api({ action: 'join', code: typed, sdp: OFFER })));
  assert.deepEqual(joins.map((j) => j.status).sort(), [200, 404, 404], 'exactly one guest may join');
  const guest = joins.find((j) => j.status === 200)!.body;

  assert.equal((await api({ action: 'poll', code: host.code, token: host.token })).body.sdp, OFFER);
  assert.equal((await api({ action: 'poll', code: host.code, token: guest.token })).body.sdp, null);

  // Only the host may answer, and strangers see and delete nothing.
  assert.equal((await api({ action: 'answer', code: host.code, token: guest.token, sdp: ANSWER })).status, 404);
  assert.equal((await api({ action: 'poll', code: host.code, token: 'wrong' })).status, 404);
  await api({ action: 'close', code: host.code, token: 'wrong' });
  assert.equal((await api({ action: 'answer', code: host.code, token: host.token, sdp: ANSWER })).status, 200);
  assert.equal((await api({ action: 'poll', code: host.code, token: guest.token })).body.sdp, ANSWER);

  await api({ action: 'close', code: host.code, token: guest.token });
  assert.equal(await store.get(host.code), null, 'details are deleted once connected');

  // Expired codes stop working and are cleaned up by the next code.
  const { body: old } = await api({ action: 'create' });
  await expire(old.code);
  assert.equal((await api({ action: 'join', code: old.code, sdp: OFFER })).status, 404);
  assert.equal((await api({ action: 'poll', code: old.code, token: old.token })).status, 404);
  await api({ action: 'create' });
  assert.equal(await store.insert(old.code, 'x', new Date(Date.now() + 1000)), true, 'the expired row is gone');
  console.log(`✓ pairing (${name})`);
}

async function main() {
  const db = new PGlite();
  await pairing(
    'postgres',
    createPostgresRoomStore(async (sql, params) => (await db.query(sql, params as unknown[])).rows as Record<string, unknown>[]),
    async (code) => void (await db.query(`UPDATE share_rooms SET expires_at = NOW() - INTERVAL '1 second' WHERE code = $1`, [code]))
  );

  const realNow = Date.now;
  await pairing('memory', createMemoryRoomStore(), async () => {
    Date.now = () => realNow() + 11 * 60 * 1000;
  });
  Date.now = realNow;

  /* Bad input */
  ip++;
  assert.equal((await api('not json')).status, 400);
  assert.equal((await api('null')).status, 400);
  assert.equal((await api({ action: 'join', code: 'ABC', sdp: OFFER })).status, 400);
  assert.equal((await api({ action: 'join', code: 'ABC234', sdp: 'a file, not connection details' })).status, 400);
  assert.equal((await api({ action: 'join', code: 'ABC234', sdp: `v=0${'x'.repeat(21_000)}` })).status, 400);
  assert.equal((await api('x'.repeat(50_000))).status, 413);
  assert.equal((await api({ action: 'nope', code: 'ABC234', token: 'x' })).status, 400);
  console.log('✓ bad requests are refused');

  /* Guessing codes is limited per network */
  const guesses = [];
  for (let i = 0; i < 61; i++) guesses.push((await api({ action: 'join', code: 'ZZZZZ9', sdp: OFFER }, '203.0.113.9')).status);
  assert.deepEqual([guesses[59], guesses[60]], [404, 429]);
  console.log('✓ attempts are limited');

  /* No database in production: refuse instead of pairing at random */
  const env = process.env as Record<string, string | undefined>;
  const saved = { NODE_ENV: env.NODE_ENV, DATABASE_URL: env.DATABASE_URL };
  setRoomStoreForTests(undefined);
  env.NODE_ENV = 'production';
  delete env.DATABASE_URL;
  const error = console.error;
  console.error = () => undefined;
  assert.equal((await api({ action: 'create' }, '203.0.113.10')).status, 503);
  console.error = error;
  Object.assign(env, saved);
  if (saved.DATABASE_URL === undefined) delete env.DATABASE_URL;
  if (saved.NODE_ENV === undefined) delete env.NODE_ENV;

  /* What the other device sends is not trusted */
  assert.equal(normaliseCode('abc-234'), 'ABC234');
  assert.equal(normaliseCode('ABC10O'), null);
  assert.ok(!/[01OIL]/.test(CODE_ALPHABET));
  assert.equal(safeFileName('../../etc/passwd'), '_.._etc_passwd');
  assert.equal(safeFileName('invoice\u202Efdp.exe'), 'invoicefdp.exe');
  assert.equal(safeFileName('..'), 'file');
  assert.equal(safeFileName('فاتورة.pdf'), 'فاتورة.pdf');
  assert.ok(safeFileName(`${'a'.repeat(400)}.pdf`).endsWith('a.pdf'));
  assert.equal(numberedName('a.tar.gz', 2), 'a.tar (2).gz');
  assert.equal(safeMimeType('image/jpeg'), 'image/jpeg');
  for (const bad of ['text/html', 'image/svg+xml', 'application/xhtml+xml', '']) assert.equal(safeMimeType(bad), 'application/octet-stream');
  const file = (name: string, size: unknown = 1) => ({ name, size, type: '' });
  assert.deepEqual(parseOffer([file('a.txt'), file('A.txt'), file('a.txt')])?.map((f) => f.name), ['a.txt', 'A (2).txt', 'a (3).txt']);
  for (const bad of [null, [], [null], [file('a', -1)], [file('a', 1.5)], [file('a', '1')], Array(MAX_FILES + 1).fill(file('a'))]) {
    assert.equal(parseOffer(bad), null);
  }
  console.log('✓ file lists from the other device are checked');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
