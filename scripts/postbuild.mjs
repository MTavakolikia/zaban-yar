#!/usr/bin/env node
/**
 * Post-build step for `output: "standalone"`.
 *
 * Copies the static assets and `public/` directory into the standalone bundle
 * so `.next/standalone/server.js` can serve the app. Implemented in Node
 * instead of shell `cp` so the build works on Windows, macOS and Linux.
 */
import { cp, access } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const standalone = path.join(root, '.next', 'standalone');

async function exists(target) {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  if (!(await exists(standalone))) {
    console.error('postbuild: .next/standalone not found. Is `output: "standalone"` enabled in next.config.ts?');
    process.exit(1);
  }

  const staticSource = path.join(root, '.next', 'static');
  if (await exists(staticSource)) {
    await cp(staticSource, path.join(standalone, '.next', 'static'), { recursive: true });
    console.log('postbuild: copied .next/static');
  }

  const publicSource = path.join(root, 'public');
  if (await exists(publicSource)) {
    await cp(publicSource, path.join(standalone, 'public'), { recursive: true });
    console.log('postbuild: copied public/');
  }

  // Prisma engine/runtime files are resolved from node_modules at runtime.
  const prismaSource = path.join(root, 'node_modules', '.prisma');
  if (await exists(prismaSource)) {
    await cp(prismaSource, path.join(standalone, 'node_modules', '.prisma'), { recursive: true });
    console.log('postbuild: copied Prisma client');
  }
}

main().catch((error) => {
  console.error('postbuild failed:', error);
  process.exit(1);
});
