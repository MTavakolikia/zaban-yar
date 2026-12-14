import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword, validatePasswordStrength } from '../../src/lib/security/password';

test('passwords are hashed with scrypt and verify correctly', async () => {
  const hash = await hashPassword('CorrectHorse9!');
  assert.match(hash, /^scrypt\$\d+\$\d+\$\d+\$/);
  assert.equal(await verifyPassword('CorrectHorse9!', hash), true);
  assert.equal(await verifyPassword('wrong-password', hash), false);
});

test('the same password produces different hashes (random salt)', async () => {
  const a = await hashPassword('CorrectHorse9!');
  const b = await hashPassword('CorrectHorse9!');
  assert.notEqual(a, b);
});

test('malformed or missing hashes are rejected without throwing', async () => {
  assert.equal(await verifyPassword('anything', null), false);
  assert.equal(await verifyPassword('anything', 'not-a-hash'), false);
  assert.equal(await verifyPassword('anything', 'scrypt$1$1$1$bad$bad'), false);
});

test('password policy rejects weak passwords', () => {
  assert.equal(validatePasswordStrength('short').ok, false);
  assert.equal(validatePasswordStrength('aaaaaaaaaaaaaaaa').ok, false);
  assert.equal(validatePasswordStrength('CorrectHorse9!').ok, true);
});
