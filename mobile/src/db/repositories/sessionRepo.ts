import type { UserRole } from '../../types/navigation';
import { hashOfflinePin, verifyOfflinePin } from '../cryptoKey';
import { getDatabase } from '../database';
import {
  generateUuidV4,
  nowIsoUtc,
  type SQLiteAdapter,
  type UserSessionRow,
} from '../types';

export interface SaveSessionInput {
  uid: string;
  identifier: string;
  role: UserRole;
  schoolId?: string | null;
  status?: string;
  offlinePin?: string | null;
}

const ACTIVE_SESSION_PK = 'current_session';

export const sessionRepo = {
  async getActiveSession(
    dbOverride?: SQLiteAdapter,
  ): Promise<UserSessionRow | null> {
    const db = dbOverride ?? (await getDatabase());
    return db.getFirstAsync<UserSessionRow>(
      'SELECT * FROM user_session WHERE id = ?',
      ACTIVE_SESSION_PK,
    );
  },

  async saveSession(
    input: SaveSessionInput,
    dbOverride?: SQLiteAdapter,
  ): Promise<UserSessionRow> {
    const db = dbOverride ?? (await getDatabase());
    const updatedAt = nowIsoUtc();
    const pinHash = input.offlinePin
      ? await hashOfflinePin(input.offlinePin)
      : null;

    await db.runAsync(
      `INSERT INTO user_session (
        id, uid, identifier, role, school_id, status, offline_pin_hash, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        uid = excluded.uid,
        identifier = excluded.identifier,
        role = excluded.role,
        school_id = excluded.school_id,
        status = excluded.status,
        offline_pin_hash = COALESCE(excluded.offline_pin_hash, user_session.offline_pin_hash),
        updated_at = excluded.updated_at`,
      ACTIVE_SESSION_PK,
      input.uid || generateUuidV4(),
      input.identifier.trim(),
      input.role,
      input.schoolId ?? null,
      input.status ?? 'active',
      pinHash,
      updatedAt,
    );

    const saved = await sessionRepo.getActiveSession(db);
    if (!saved) {
      throw new Error('Failed to persist user_session record.');
    }
    return saved;
  },

  async verifySessionPin(
    pin: string,
    dbOverride?: SQLiteAdapter,
  ): Promise<boolean> {
    const session = await sessionRepo.getActiveSession(dbOverride);
    return verifyOfflinePin(pin, session?.offline_pin_hash ?? null);
  },

  async clearSession(dbOverride?: SQLiteAdapter): Promise<void> {
    const db = dbOverride ?? (await getDatabase());
    await db.runAsync('DELETE FROM user_session WHERE id = ?', ACTIVE_SESSION_PK);
  },
};
