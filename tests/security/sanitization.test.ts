import test from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeHtml,
  isSafeUrl,
  safeJsonLd,
  sanitizePlainText,
  sanitizeRedirectPath,
} from '../../src/lib/security/sanitization';
import { sanitizeRichHtml } from '../../src/lib/security/sanitize-html';

test('HTML escaping neutralises markup', () => {
  assert.equal(escapeHtml('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;');
});

test('plain-text sanitisation strips control characters and caps length', () => {
  assert.equal(sanitizePlainText('  hi\u0000there  '), 'hithere');
  assert.equal(sanitizePlainText('abcdef', 3), 'abc');
});

test('safeJsonLd cannot break out of a script element', () => {
  const encoded = safeJsonLd({ title: '</script><script>alert(1)</script>' });
  assert.equal(encoded.includes('<'), false);
  assert.equal(encoded.includes('>'), false);
  assert.ok(encoded.includes('\\u003c'));
});

test('unsafe URL schemes are rejected', () => {
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('data:text/html,<script>'), false);
  assert.equal(isSafeUrl('//evil.example/path'), false);
  assert.equal(isSafeUrl('https://zabanyar.com/blog'), true);
  assert.equal(isSafeUrl('/dashboard'), true);
  assert.equal(isSafeUrl('mailto:a@b.co'), false);
  assert.equal(isSafeUrl('mailto:a@b.co', { allowMailto: true }), true);
});

test('redirect paths cannot be used for open redirects', () => {
  assert.equal(sanitizeRedirectPath('//evil.example'), '/dashboard');
  assert.equal(sanitizeRedirectPath('/\\evil.example'), '/dashboard');
  assert.equal(sanitizeRedirectPath('https://evil.example'), '/dashboard');
  assert.equal(sanitizeRedirectPath('/%2F%2Fevil.example'), '/dashboard');
  assert.equal(sanitizeRedirectPath('/dashboard/bookings'), '/dashboard/bookings');
});

test('rich HTML sanitisation removes scripts and event handlers', () => {
  const dirty =
    '<p>hello</p><script>alert(1)</script><img src="x" onerror="alert(2)">' +
    '<a href="javascript:alert(3)">click</a><iframe src="https://evil.example"></iframe>';
  const clean = sanitizeRichHtml(dirty);
  assert.equal(clean.includes('<script'), false);
  assert.equal(clean.includes('onerror'), false);
  assert.equal(clean.includes('javascript:'), false);
  assert.equal(clean.includes('<iframe'), false);
  assert.ok(clean.includes('hello'));
});
