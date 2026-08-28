// ═══════════════════════════════════════════════════════════
// ZabanYar - Seed Runner Script
// ═══════════════════════════════════════════════════════════
// Run with: npx tsx scripts/seed-all.ts
// ═══════════════════════════════════════════════════════════

async function main() {
  console.log('🚀 Running seed script...\n');
  // Dynamic import triggers the seed file's self-executing main()
  await import('../prisma/seed');
}

main().catch((err) => {
  console.error('❌ Seed runner failed:', err);
  process.exit(1);
});