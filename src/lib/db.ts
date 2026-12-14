import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

/**
 * The database connection string is read exclusively from the environment.
 *
 * SECURITY: never hard-code credentials here. A production connection string
 * was previously committed to this file and must be treated as compromised
 * (rotate the database password and purge this file from VCS history).
 */
function requireDatabaseUrl(): string | undefined {
  const url = process.env.DATABASE_URL?.trim()
  if (url) return url
  if (process.env.NODE_ENV === 'production') {
    throw new Error('DATABASE_URL must be configured in production.')
  }
  // Development fallback: local SQLite file (git-ignored).
  return 'file:./db/custom.db'
}

export const DATABASE_URL = requireDatabaseUrl()

function createClient(): PrismaClient {
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    ...(DATABASE_URL ? { datasources: { db: { url: DATABASE_URL } } } : {}),
  })
}

export const prisma = globalForPrisma.prisma ?? createClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// Re-export as `db` for backward compatibility with existing imports
export { prisma as db }
