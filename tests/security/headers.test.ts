import test from 'node:test';
import assert from 'node:assert/strict';
import { buildContentSecurityPolicy, securityHeaders, createNonce } from '../../src/lib/security/headers';

test('nonces are unique and sufficiently long', () => {
  const a = createNonce();
  const b = createNonce();
  assert.notEqual(a, b);
  assert.ok(Buffer.from(a, 'base64').length >= 16);
});

test('CSP is nonce-based and locks down dangerous directives', () => {
  const csp = buildContentSecurityPolicy({ nonce: 'abc123' });
  assert.match(csp, /script-src 'self' 'nonce-abc123' 'strict-dynamic'/);
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /base-uri 'self'/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /form-action 'self'/);
});

test('security headers are complete', () => {
  const headers = securityHeaders({ nonce: 'abc123', html: true });
  assert.equal(headers['X-Content-Type-Options'], 'nosniff');
  assert.equal(headers['X-Frame-Options'], 'DENY');
  assert.equal(headers['Referrer-Policy'], 'strict-origin-when-cross-origin');
  assert.equal(headers['Cross-Origin-Opener-Policy'], 'same-origin');
  assert.equal(headers['Cross-Origin-Resource-Policy'], 'same-origin');
  assert.match(headers['Content-Security-Policy'], /nonce-abc123/);
});

test('CSP header is omitted for non-HTML responses', () => {
  const headers = securityHeaders({ html: false });
  assert.equal(headers['Content-Security-Policy'], undefined);
});
