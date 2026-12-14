import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getClientIp,
  isPrivateIp,
  maskIpForLogs,
  normaliseIp,
  ipRateLimitKey,
} from '../../src/lib/security/ip-address';

function req(headers: Record<string, string>) {
  return { headers: new Headers(headers) };
}

test('uses the right-most X-Forwarded-For entry (single trusted proxy)', () => {
  const result = getClientIp(req({ 'x-forwarded-for': '6.6.6.6, 203.0.113.9' }), 1);
  assert.equal(result.ip, '203.0.113.9');
  assert.equal(result.source, 'x-forwarded-for');
});

test('ignores left-most attacker-controlled X-Forwarded-For entries', () => {
  const spoofed = getClientIp(req({ 'x-forwarded-for': 'not-an-ip, 198.51.100.7' }), 1);
  assert.equal(spoofed.ip, '198.51.100.7');
});

test('ignores forwarding headers when no proxy is trusted', () => {
  assert.equal(getClientIp(req({ 'x-forwarded-for': '203.0.113.9' }), 0).ip, 'unknown');
});

test('falls back to a shared unknown bucket for invalid input', () => {
  assert.equal(getClientIp(req({ 'x-forwarded-for': '<<<>>>' }), 1).ip, 'unknown');
});

test('normalises IPv6 and masks log output', () => {
  assert.equal(normaliseIp('2001:DB8::1'), '2001:db8::1');
  assert.equal(maskIpForLogs('203.0.113.42'), '203.0.113.0');
  assert.match(maskIpForLogs('2001:db8:abcd::1'), /^2001:db8:abcd::/);
});

test('IPv6 buckets are grouped by /64', () => {
  assert.equal(ipRateLimitKey('2001:db8:1:2::1'), ipRateLimitKey('2001:db8:1:2::9999'));
  assert.notEqual(ipRateLimitKey('2001:db8:1:2::1'), ipRateLimitKey('2001:db8:9:9::1'));
});

test('private, loopback and metadata ranges are recognised', () => {
  for (const ip of [
    '127.0.0.1',
    '10.1.2.3',
    '172.16.5.5',
    '192.168.1.1',
    '169.254.169.254',
    '100.64.0.1',
    '::1',
    'fe80::1',
    'fc00::1',
    '::ffff:127.0.0.1',
  ]) {
    assert.equal(isPrivateIp(ip), true, `${ip} should be private`);
  }
  assert.equal(isPrivateIp('8.8.8.8'), false);
  assert.equal(isPrivateIp('2001:4860:4860::8888'), false);
});
