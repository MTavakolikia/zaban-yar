/**
 * Next.js instrumentation hook.
 *
 * Runs once when the server starts. Refuses to boot production with missing or
 * insecure security configuration (session secret, database URL).
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { assertProductionEnvironment } = await import('./lib/security/config');
  assertProductionEnvironment();
}
