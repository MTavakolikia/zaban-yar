/**
 * Persistent audit trail for security-relevant state changes.
 *
 * Server-only. Writes must never break the primary request: failures are
 * logged and swallowed.
 */

import { db } from '@/lib/db';
import { logSecurityEvent } from './security-logger';
import { getClientIp } from '../ip-address';
import { PROXY } from '../config';

export interface AuditLogInput {
  userId?: string | null;
  action: string;
  resource: string;
  resourceId?: string | null;
  request?: Request;
  metadata?: Record<string, unknown>;
}

const MAX_METADATA_BYTES = 4096;

function sanitiseMetadata(metadata: Record<string, unknown> | undefined): string | null {
  if (!metadata) return null;
  try {
    const json = JSON.stringify(metadata, (_key, value) => {
      if (typeof value === 'string' && value.length > 500) return `${value.slice(0, 500)}…`;
      return value;
    });
    if (json.length > MAX_METADATA_BYTES) return json.slice(0, MAX_METADATA_BYTES);
    return json;
  } catch {
    return null;
  }
}

export async function writeAuditLog(input: AuditLogInput): Promise<void> {
  try {
    let ipAddress: string | null = null;
    let userAgent: string | null = null;
    if (input.request) {
      ipAddress = getClientIp(input.request, PROXY.trustedHops).ip;
      userAgent = input.request.headers.get('user-agent')?.slice(0, 300) ?? null;
    }
    await db.auditLog.create({
      data: {
        userId: input.userId ?? null,
        action: input.action.slice(0, 100),
        resource: input.resource.slice(0, 100),
        resourceId: input.resourceId?.slice(0, 100) ?? null,
        ipAddress,
        userAgent,
        metadata: sanitiseMetadata(input.metadata),
      },
    });
  } catch (error) {
    logSecurityEvent('error', 'audit_log_write_failed', {
      action: input.action,
      resource: input.resource,
      error: error instanceof Error ? error.message : 'unknown',
    });
  }
}

/** Fire-and-forget variant for hot paths. */
export function audit(input: AuditLogInput): void {
  void writeAuditLog(input);
}
