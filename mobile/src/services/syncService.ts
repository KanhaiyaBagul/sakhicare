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
import type { ManagedUser } from '../db/seedData';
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
          'Offline demo session active. Sign in online with Firebase credentials to sync to Cloud Firestore.',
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
              await setDoc(
                doc(firestore, 'users', row.entity_id),
                {
                  ...payload,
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

  async pushAdminUserApproval(user: ManagedUser): Promise<void> {
    const auth = getFirebaseAuth();
    if (!auth.currentUser) return;
    const firestore = getFirebaseDb();
    await setDoc(
      doc(firestore, 'users', user.id),
      {
        status: user.status.toLowerCase(),
        schoolId: user.assignment.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        assignedClasses:
          user.role === 'Teacher'
            ? user.assignment.split(',').map((s) => s.trim())
            : [],
        assignedSchools:
          user.role === 'Healthcare Worker' ? [user.assignment] : [],
        updatedAt: nowIsoUtc(),
      },
      { merge: true },
    );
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
