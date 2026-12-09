import NetInfo from '@react-native-community/netinfo';
import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { initDatabase } from '../db/database';
import { clinicalRepo } from '../db/repositories/clinicalRepo';
import { sessionRepo } from '../db/repositories/sessionRepo';
import { settingsRepo } from '../db/repositories/settingsRepo';
import type { AccountStatus, ManagedUser } from '../db/seedData';
import { nowIsoUtc, type SQLiteAdapter } from '../db/types';
import { getFirebaseAuth, getFirebaseDb } from './firebase';

export interface SyncRunSummary {
  ok: boolean;
  pushed: number;
  pulled: number;
  failed: number;
  message: string;
}

const KEY_LAST_PULL_AT = 'last_pull_iso_at';

function mapEntityCollection(entityType: string): string | null {
  switch (entityType) {
    case 'students':
      return 'students';
    case 'menstrual_baselines':
      return 'menstrual_baselines';
    case 'screenings':
      return 'screenings';
    case 'followups':
      return 'followups';
    case 'health_reports':
      return 'reports';
    default:
      return null;
  }
}

let isSyncRunning = false;

export const syncService = {
  /**
   * Two-way Outbox Sync:
   * 1) Checks NetInfo connectivity
   * 2) Enforces Admin Approval Gate (`status === 'active'`)
   * 3) Pushes pending SQLite `sync_outbox` rows to Firestore
   * 4) Pulls updated school records since `last_pull_iso_at` into SQLite
   */
  async syncOutboxWithFirestore(
    dbOverride?: SQLiteAdapter,
  ): Promise<SyncRunSummary> {
    if (isSyncRunning) {
      return {
        ok: false,
        pushed: 0,
        pulled: 0,
        failed: 0,
        message: 'Sync already in progress.',
      };
    }

    const net = await NetInfo.fetch();
    const online = Boolean(net.isConnected && net.isInternetReachable !== false);
    if (!online) {
      return {
        ok: false,
        pushed: 0,
        pulled: 0,
        failed: 0,
        message: 'Device is offline. Records remain safely queued locally.',
      };
    }

    const db = dbOverride ?? (await initDatabase());
    const session = await sessionRepo.getActiveSession(db);

    if (!session) {
      return {
        ok: false,
        pushed: 0,
        pulled: 0,
        failed: 0,
        message: 'Sign in with Firebase credentials to enable cloud sync.',
      };
    }

    // Admin Approval Gate
    if (session.status !== 'active') {
      return {
        ok: false,
        pushed: 0,
        pulled: 0,
        failed: 0,
        message:
          'Account pending Admin approval. Cloud sync unlocks after approval.',
      };
    }

    const auth = getFirebaseAuth();
    if (typeof (auth as unknown as { authStateReady?: () => Promise<void> }).authStateReady === 'function') {
      await (auth as unknown as { authStateReady: () => Promise<void> }).authStateReady();
    }
    if (!auth.currentUser) {
      return {
        ok: false,
        pushed: 0,
        pulled: 0,
        failed: 0,
        message:
          'Local session is not linked to Firebase Auth yet. Sign in online with Firebase credentials to sync.',
      };
    }

    isSyncRunning = true;
    let pushed = 0;
    let pulled = 0;
    let failed = 0;

    try {
      const firestore = getFirebaseDb();
      const schoolId = session.school_id || 'zp-high-school';
      const pendingRows = await clinicalRepo.getPendingOutboxRows(db);

      for (const row of pendingRows) {
        try {
          const payload = JSON.parse(row.payload_json) as Record<
            string,
            unknown
          >;

          if (row.entity_type === 'managed_users') {
            if (session.role === 'admin') {
              const targetStatus = String(
                payload.status ?? 'Pending',
              ).toLowerCase();
              const targetAssignment = String(payload.assignment ?? '');
              const targetRole = String(payload.role ?? 'Teacher');
              await setDoc(
                doc(firestore, 'users', row.entity_id),
                {
                  status: targetStatus,
                  schoolId:
                    targetAssignment
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/(^-|-$)/g, '') || 'zp-high-school',
                  assignedClasses:
                    targetRole === 'Teacher'
                      ? targetAssignment
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean)
                      : [],
                  assignedSchools:
                    targetRole === 'Healthcare Worker' && targetAssignment
                      ? [targetAssignment]
                      : [],
                  updatedAt: row.updated_at,
                },
                { merge: true },
              );
            }
          } else {
            const subCol = mapEntityCollection(row.entity_type);
            if (subCol) {
              const targetRef = doc(
                firestore,
                'schools',
                schoolId,
                subCol,
                row.entity_id,
              );
              // Screenings & menstrual baselines are append-only
              const isAppendOnly =
                row.entity_type === 'screenings' ||
                row.entity_type === 'menstrual_baselines';
              const docPayload = {
                ...payload,
                id: row.entity_id,
                schoolId,
                syncedByUid: auth.currentUser.uid,
                updatedAt: row.updated_at,
              };
              if (isAppendOnly) {
                await setDoc(targetRef, docPayload);
              } else {
                await setDoc(targetRef, docPayload, { merge: true });
              }
            }
          }

          await clinicalRepo.markOutboxRowSynced(
            row.id,
            row.entity_type,
            row.entity_id,
            db,
          );
          pushed += 1;
        } catch (err) {
          failed += 1;
          const msg =
            (err as { message?: string })?.message ?? 'Firestore write failed';
          await clinicalRepo.markOutboxRowError(row.id, msg, db);
        }
      }

      // Pull updates from Firestore since last_pull_iso_at
      const lastPull =
        (await settingsRepo.getSetting(KEY_LAST_PULL_AT, db)) ??
        '1970-01-01T00:00:00.000Z';

      const [studentsSnap, screeningsSnap, followupsSnap] = await Promise.all([
        getDocs(
          query(
            collection(firestore, 'schools', schoolId, 'students'),
            where('updatedAt', '>', lastPull),
          ),
        ),
        getDocs(
          query(
            collection(firestore, 'schools', schoolId, 'screenings'),
            where('updatedAt', '>', lastPull),
          ),
        ),
        getDocs(
          query(
            collection(firestore, 'schools', schoolId, 'followups'),
            where('updatedAt', '>', lastPull),
          ),
        ),
      ]);

      pulled = await clinicalRepo.mergeRemoteRecords(
        {
          students: studentsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
          screenings: screeningsSnap.docs.map((d) => ({
            id: d.id,
            ...d.data(),
          })),
          followups: followupsSnap.docs.map((d) => ({
            id: d.id,
            ...d.data(),
          })),
        },
        db,
      );

      if (session.role === 'admin') {
        const remoteUsersRes = await this.fetchRemoteUsersForAdmin(db);
        if (remoteUsersRes.ok) {
          pulled += remoteUsersRes.count;
        }
      }

      const syncTs = nowIsoUtc();
      await settingsRepo.setSetting(KEY_LAST_PULL_AT, syncTs, db);
      await settingsRepo.setLastSyncLabel('just now', db);

      return {
        ok: failed === 0,
        pushed,
        pulled,
        failed,
        message:
          failed === 0
            ? `Synced ${pushed} pushed, ${pulled} pulled with Cloud Firestore.`
            : `Synced ${pushed} items, ${failed} failed. Check network or permissions.`,
      };
    } catch (err) {
      return {
        ok: false,
        pushed,
        pulled,
        failed: failed + 1,
        message:
          (err as { message?: string })?.message ?? 'Cloud sync failed.',
      };
    } finally {
      isSyncRunning = false;
    }
  },

  async pushAdminUserApproval(
    user: ManagedUser,
    dbOverride?: SQLiteAdapter,
  ): Promise<void> {
    try {
      const net = await NetInfo.fetch();
      if (!net.isConnected || net.isInternetReachable === false) {
        return;
      }
      const auth = getFirebaseAuth();
      if (!auth.currentUser) return;
      const firestore = getFirebaseDb();
      await setDoc(
        doc(firestore, 'users', user.id),
        {
          status: user.status.toLowerCase(),
          schoolId:
            user.assignment
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, '') || 'zp-high-school',
          assignedClasses:
            user.role === 'Teacher'
              ? user.assignment
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean)
              : [],
          assignedSchools:
            user.role === 'Healthcare Worker' && user.assignment
              ? [user.assignment]
              : [],
          updatedAt: nowIsoUtc(),
        },
        { merge: true },
      );
      if (dbOverride) {
        await clinicalRepo.markOutboxRowSynced(
          user.id,
          'managed_users',
          user.id,
          dbOverride,
        );
      }
    } catch {
      // Queued in local sync_outbox; will retry on next syncOutboxWithFirestore()
    }
  },

  /**
   * Fetches all registered Teachers & Healthcare Workers from Firestore `/users`
   * for the Admin User Management screen and persists them into SQLite.
   */
  async fetchRemoteUsersForAdmin(dbOverride?: SQLiteAdapter): Promise<{
    ok: boolean;
    count: number;
    message: string;
  }> {
    const net = await NetInfo.fetch();
    const online = Boolean(net.isConnected && net.isInternetReachable !== false);
    if (!online) {
      return {
        ok: false,
        count: 0,
        message: 'Device is offline. Showing cached users from SQLite.',
      };
    }

    const db = dbOverride ?? (await initDatabase());
    const session = await sessionRepo.getActiveSession(db);
    if (!session || session.role !== 'admin' || session.status !== 'active') {
      return {
        ok: false,
        count: 0,
        message: 'Active Admin Firebase session is required.',
      };
    }

    const auth = getFirebaseAuth();
    if (
      typeof (auth as unknown as { authStateReady?: () => Promise<void> })
        .authStateReady === 'function'
    ) {
      await (
        auth as unknown as { authStateReady: () => Promise<void> }
      ).authStateReady();
    }
    if (!auth.currentUser) {
      return {
        ok: false,
        count: 0,
        message: 'Sign in online as Admin to fetch live Firestore users.',
      };
    }

    try {
      const firestore = getFirebaseDb();
      const usersSnap = await getDocs(query(collection(firestore, 'users')));
      const mapped: ManagedUser[] = [];

      for (const snap of usersSnap.docs) {
        const data = snap.data() as Record<string, unknown>;
        const rawRole = String(data.role ?? '').toLowerCase();
        if (rawRole !== 'teacher' && rawRole !== 'healthcare_worker') {
          continue;
        }
        const rawStatus = String(data.status ?? 'pending').toLowerCase();
        const status: AccountStatus =
          rawStatus === 'active'
            ? 'Active'
            : rawStatus === 'blocked'
              ? 'Blocked'
              : 'Pending';

        const classes = Array.isArray(data.assignedClasses)
          ? data.assignedClasses.map(String).filter(Boolean)
          : [];
        const schools = Array.isArray(data.assignedSchools)
          ? data.assignedSchools.map(String).filter(Boolean)
          : [];
        const assignment =
          rawRole === 'teacher'
            ? classes.join(', ') ||
              String(data.schoolName ?? data.schoolId ?? 'Awaiting assignment')
            : schools.join(', ') ||
              String(data.organization ?? data.schoolId ?? 'Awaiting assignment');

        mapped.push({
          id: snap.id,
          name: String(data.fullName ?? data.email ?? snap.id),
          email: data.email ? String(data.email) : undefined,
          role: rawRole === 'healthcare_worker' ? 'Healthcare Worker' : 'Teacher',
          assignment,
          schoolId: data.schoolId ? String(data.schoolId) : null,
          status,
        });
      }

      const upserted = await clinicalRepo.upsertManagedUsersFromRemote(
        mapped,
        db,
      );
      return {
        ok: true,
        count: upserted,
        message: `Loaded ${mapped.length} staff accounts from Cloud Firestore.`,
      };
    } catch (err) {
      return {
        ok: false,
        count: 0,
        message:
          (err as { message?: string })?.message ??
          'Failed to fetch staff accounts from Firestore.',
      };
    }
  },

  subscribeToNetworkChanges(
    onConnectivityChange: (isOffline: boolean) => void,
    onReconnectSync?: () => void,
  ): () => void {
    let wasOffline: boolean | null = null;
    return NetInfo.addEventListener((state) => {
      const online = Boolean(
        state.isConnected && state.isInternetReachable !== false,
      );
      const isOffline = !online;
      onConnectivityChange(isOffline);

      if (wasOffline === true && online && onReconnectSync) {
        onReconnectSync();
      }
      wasOffline = isOffline;
    });
  },
};
