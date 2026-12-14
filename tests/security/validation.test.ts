import test from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';
import { readJson, parseQuery, assertJsonDepth, paginationFrom } from '../../src/lib/security/validation';
import { PayloadTooLargeError, ValidationError } from '../../src/lib/security/errors/security-errors';

const schema = z.object({ email: z.string().email(), name: z.string().min(2).max(10) });

function postRequest(body: string, headers: Record<string, string> = {}) {
  return new Request('http://localhost/api/test', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body,
  });
}

test('readJson parses and validates JSON bodies', async () => {
  const parsed = await readJson(postRequest(JSON.stringify({ email: 'a@b.co', name: 'Ali' })), schema);
  assert.equal(parsed.name, 'Ali');
});

test('readJson rejects wrong content type', async () => {
  await assert.rejects(
    readJson(postRequest('{}', { 'content-type': 'text/plain' }), schema),
    (error: unknown) => error instanceof Error && error.message.includes('application/json')
  );
});

test('readJson rejects invalid payloads with field details', async () => {
  await assert.rejects(
    readJson(postRequest(JSON.stringify({ email: 'nope', name: 'A' })), schema),
    (error: unknown) => error instanceof ValidationError
  );
});

test('readJson enforces byte limits from header and streamed body', async () => {
  await assert.rejects(
    readJson(postRequest('{}', { 'content-length': '999999' }), schema, { maxBytes: 100 }),
    (error: unknown) => error instanceof PayloadTooLargeError
  );
  const big = JSON.stringify({ email: 'a@b.co', name: 'A'.repeat(500) });
  await assert.rejects(
    readJson(postRequest(big), schema, { maxBytes: 50 }),
    (error: unknown) => error instanceof PayloadTooLargeError
  );
});

test('deeply nested payloads are rejected', () => {
  let nested: unknown = 1;
  for (let i = 0; i < 20; i += 1) nested = { nested };
  assert.throws(() => assertJsonDepth(nested), ValidationError);
});

test('query parsing enforces pagination bounds', () => {
  assert.deepEqual(parseQuery('http://localhost/x?page=2&limit=10', z.object({ page: z.coerce.number(), limit: z.coerce.number() })), {
    page: 2,
    limit: 10,
  });
  assert.throws(() => paginationFrom('http://localhost/x?limit=100000'), ValidationError);
  assert.equal(paginationFrom('http://localhost/x?page=2&limit=10').skip, 10);
});
