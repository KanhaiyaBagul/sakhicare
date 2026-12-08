import { generateUuidV4, nowIsoUtc, type SQLiteAdapter } from '../types';

export async function enqueueSyncAndAudit(
  db: SQLiteAdapter,
  params: {
    entityType: string;
    entityId: string;
    operation: 'upsert' | 'insert' | 'update';
    payload: unknown;
    auditAction: string;
    actorId?: string | null;
  },
): Promise<void> {
  const timestamp = nowIsoUtc();
  const outboxId = generateUuidV4();
  const auditId = generateUuidV4();

  await db.runAsync(
    `INSERT INTO sync_outbox (
      id, entity_type, entity_id, operation, payload_json, sync_status, attempts, last_error, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, 'pending', 0, NULL, ?, ?)`,
    outboxId,
    params.entityType,
    params.entityId,
    params.operation,
    JSON.stringify(params.payload),
    timestamp,
    timestamp,
  );

  await db.runAsync(
    `INSERT INTO audit_logs (
      id, actor_id, action, entity_type, entity_id, details_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    auditId,
    params.actorId ?? null,
    params.auditAction,
    params.entityType,
    params.entityId,
    JSON.stringify(params.payload),
    timestamp,
  );
}
