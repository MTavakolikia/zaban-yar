import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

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
function requireDatabaseUrl(): string {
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
  const adapter = new PrismaBetterSqlite3({ url: DATABASE_URL })
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  })
}

export const prisma = globalForPrisma.prisma ?? createClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// Re-export as `db` for backward compatibility with existing imports
export { prisma as db }
