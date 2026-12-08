import * as SQLite from 'expo-sqlite';
import { getOrCreateDatabaseKey } from './cryptoKey';
import { runMigrations } from './schema';
import type { SQLiteAdapter } from './types';

export const DATABASE_NAME = 'sakhicare_encrypted.db';

let dbInstance: SQLiteAdapter | null = null;
let initPromise: Promise<SQLiteAdapter> | null = null;

/**
 * Opens the encrypted SQLite database (via SQLCipher PRAGMA key when available),
 * enables foreign keys, and runs schema migrations.
 */
export async function initDatabase(
  customAdapter?: SQLiteAdapter,
): Promise<SQLiteAdapter> {
  if (customAdapter) {
    await runMigrations(customAdapter);
    dbInstance = customAdapter;
    return customAdapter;
  }

  if (dbInstance) {
    return dbInstance;
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
    const key = await getOrCreateDatabaseKey();
    try {
      // Escaped hex key; applies SQLCipher encryption when native SQLCipher is active
      await db.execAsync(`PRAGMA key = "x'${key}'";`);
    } catch {
      // Non-SQLCipher environments (e.g., web preview) continue cleanly
    }
    await db.execAsync('PRAGMA foreign_keys = ON;');
    await runMigrations(db);
    dbInstance = db;
    return db;
  })();

  try {
    return await initPromise;
  } finally {
    initPromise = null;
  }
}

export async function getDatabase(): Promise<SQLiteAdapter> {
  if (dbInstance) return dbInstance;
  return initDatabase();
}

export async function closeDatabase(): Promise<void> {
  if (dbInstance) {
    await dbInstance.closeAsync();
    dbInstance = null;
  }
  initPromise = null;
}
