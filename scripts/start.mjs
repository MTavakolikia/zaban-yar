#!/usr/bin/env node
/**
 * Cross-platform production start for the standalone Next.js server.
 * Equivalent to `NODE_ENV=production node .next/standalone/server.js`.
 *
 * SQLite note: `DATABASE_URL=file:./db/custom.db` is resolved by Prisma relative
 * to the process working directory. The standalone bundle lives in
 * `.next/standalone`, so the relative path is rewritten to an absolute path
 * rooted at the repository before the server starts. Use an absolute
 * `DATABASE_URL` (or PostgreSQL) in real deployments.
 */
import 'dotenv/config';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const server = path.join(root, '.next', 'standalone', 'server.js');

function normaliseDatabaseUrl(value) {
  if (!value) return value;
  const match = /^file:(\.\/.+|\.\.\/.+)$/.exec(value);
  if (!match) return value;
  // Prisma expects POSIX separators in SQLite URLs, even on Windows.
  const absolute = path.resolve(root, match[1]).replace(/\\/g, '/');
  return `file:${absolute}`;
}

if (!existsSync(server)) {
  console.error(`start: ${server} not found. Run \`npm run build\` first.`);
  process.exit(1);
}

const env = {
  ...process.env,
  NODE_ENV: 'production',
  PORT: process.env.PORT ?? '3000',
  HOSTNAME: process.env.HOSTNAME ?? '0.0.0.0',
};

if (env.DATABASE_URL) {
  env.DATABASE_URL = normaliseDatabaseUrl(env.DATABASE_URL);
}

const child = spawn(process.execPath, [server], { stdio: 'inherit', env });

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal));
}
