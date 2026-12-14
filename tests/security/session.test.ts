import test from 'node:test';
import assert from 'node:assert/strict';
import { signSessionToken, verifySessionToken, sessionCookie, clearedSessionCookie, readSessionCookie } from '../../src/lib/security/session';

process.env.SESSION_SECRET = process.env.SESSION_SECRET ?? 'test-secret-that-is-long-enough-0123456789';

test('signed session token verifies and contains expected claims', async () => {
  const token = await signSessionToken({ id: 'user_1', role: 'ADMIN' });
  const verified = await verifySessionToken(token);
  assert.ok(verified);
  assert.equal(verified.sub, 'user_1');
  assert.equal(verified.role, 'ADMIN');
});

test('tampered payload is rejected', async () => {
  const token = await signSessionToken({ id: 'user_1', role: 'STUDENT' });
  const [version, payload, signature] = token.split('.');
  const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  decoded.role = 'ADMIN';
  const forgedPayload = Buffer.from(JSON.stringify(decoded)).toString('base64url');
  const forged = `${version}.${forgedPayload}.${signature}`;
  assert.equal(await verifySessionToken(forged), null);
});

test('unsigned legacy tokens (raw id / base64 JSON) are rejected', async () => {
  assert.equal(await verifySessionToken('user_1'), null);
  const legacy = Buffer.from(JSON.stringify({ id: 'user_1' })).toString('base64');
  assert.equal(await verifySessionToken(legacy), null);
});

test('expired tokens are rejected', async () => {
  const token = await signSessionToken(
    { id: 'user_1', role: 'STUDENT' },
    { ttlSeconds: 60, now: Math.floor(Date.now() / 1000) - 120 }
  );
  assert.equal(await verifySessionToken(token), null);
});

test('session cookie is HttpOnly, SameSite=Lax and path-scoped', async () => {
  const token = await signSessionToken({ id: 'u', role: 'STUDENT' });
  const cookie = sessionCookie(token);
  assert.match(cookie, /^__session=/);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Path=\//);
  assert.match(clearedSessionCookie(), /Max-Age=0/);
});

test('readSessionCookie extracts only the session cookie', () => {
  const request = {
    headers: new Headers({ cookie: 'theme=dark; __session=abc.def.ghi; other=1' }),
  };
  assert.equal(readSessionCookie(request), 'abc.def.ghi');
});
