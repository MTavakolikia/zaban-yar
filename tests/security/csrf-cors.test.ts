import test from 'node:test';
import assert from 'node:assert/strict';
import { assertSameOrigin } from '../../src/lib/security/csrf';
import { corsHeaders } from '../../src/lib/security/cors';
import { CsrfError } from '../../src/lib/security/errors/security-errors';

function unsafe(headers: Record<string, string> = {}) {
  return { method: 'POST', headers: new Headers(headers) };
}

test('same-origin requests are accepted', () => {
  assert.doesNotThrow(() => assertSameOrigin(unsafe({ origin: 'http://localhost:3000' })));
});

test('cross-origin and lookalike origins are rejected', () => {
  assert.throws(() => assertSameOrigin(unsafe({ origin: 'https://evil.example' })), CsrfError);
  assert.throws(
    () => assertSameOrigin(unsafe({ origin: 'http://localhost:3000.evil.example' })),
    CsrfError
  );
});

test('cross-site Sec-Fetch-Site is rejected', () => {
  assert.throws(() => assertSameOrigin(unsafe({ 'sec-fetch-site': 'cross-site' })), CsrfError);
  assert.doesNotThrow(() => assertSameOrigin(unsafe({ 'sec-fetch-site': 'same-origin' })));
});

test('a cookie-authenticated request without origin evidence is rejected', () => {
  assert.throws(() => assertSameOrigin(unsafe({ cookie: '__session=abc' })), CsrfError);
});

test('safe methods do not require origin checks', () => {
  assert.doesNotThrow(() =>
    assertSameOrigin({ method: 'GET', headers: new Headers() })
  );
});

test('CORS reflects only allow-listed origins and never uses a wildcard', () => {
  const allowed = corsHeaders({ headers: new Headers({ origin: 'http://localhost:3000' }) });
  assert.equal(allowed['Access-Control-Allow-Origin'], 'http://localhost:3000');
  assert.equal(allowed['Access-Control-Allow-Credentials'], 'true');

  const denied = corsHeaders({ headers: new Headers({ origin: 'https://evil.example' }) });
  assert.equal(denied['Access-Control-Allow-Origin'], undefined);
  assert.equal(denied.Vary, 'Origin');
});
