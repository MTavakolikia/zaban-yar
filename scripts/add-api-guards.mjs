/**
 * One-off codemod: add guardApiRequest() to existing API route handlers.
 * Run with: node scripts/add-api-guards.mjs
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.cwd();
const apiDir = join(root, 'src', 'app', 'api');

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (entry === 'route.ts') out.push(full);
  }
  return out;
}

const adminPolicies = new Set([
  'users',
  'roles',
  'coupons',
  'logs',
  'analytics',
  'payments',
  'invoices',
]);

const files = walk(apiDir);
let changed = 0;

for (const file of files) {
  const rel = relative(root, file).replaceAll('\\', '/');
  if (rel.includes('/auth/') || rel.includes('/blog/[slug]/')) continue;

  let source = readFileSync(file, 'utf8');
  if (source.includes('guardApiRequest')) continue;

  const isDashboard = rel.includes('/dashboard/');
  const isPublic = !isDashboard;
  if (!isDashboard && !isPublic) continue;

  const isAdmin = isDashboard && [...adminPolicies].some((segment) => rel.includes(`/dashboard/${segment}/`));

  let added = false;
  source = source.replace(
    /export async function (GET|POST|PUT|PATCH|DELETE)\(([^)]*)\) \{\r?\n(\s*)try \{/g,
    (match, method, args, indent) => {
      const policy = method === 'GET'
        ? (isDashboard ? 'dashboard-read' : 'public-read')
        : (isAdmin ? 'admin-write' : isDashboard ? 'user-write' : 'public-read');
      const param = args.trim().startsWith('request') ? 'request' : 'req';
      added = true;
      return (
        `export async function ${method}(${args}) {\n` +
        `${indent}const guard = await guardApiRequest(${param}, '${policy}', { allowedMethods: ['${method}'] });\n` +
        `${indent}if (!guard.ok) return guard.response;\n\n` +
        `${indent}try {`
      );
    }
  );

  if (!added) {
    console.log('SKIP (no matching handler):', rel);
    continue;
  }

  // Ensure the import exists.
  if (!source.includes("from '@/lib/security/api-guard'")) {
    const anchor = source.match(/^import .*?;\r?\n/m);
    if (anchor) {
      source = source.replace(anchor[0], `${anchor[0]}import { guardApiRequest } from '@/lib/security/api-guard';\n`);
    } else {
      source = `import { guardApiRequest } from '@/lib/security/api-guard';\n` + source;
    }
  }

  // Handler parameters may be named `request` rather than `req`.

  writeFileSync(file, source, 'utf8');
  changed += 1;
  console.log('UPDATED:', rel);
}

console.log(`\nDone. ${changed} file(s) updated.`);
