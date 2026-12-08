import type { SupportedLanguage } from '../../types/navigation';
import { getDatabase } from '../database';
import { nowIsoUtc, type SQLiteAdapter } from '../types';

const KEY_LANGUAGE = 'language_code';
const KEY_ONBOARDING_COMPLETED = 'onboarding_completed';
const KEY_LAST_SYNC_AT = 'last_sync_at';

export const settingsRepo = {
  async getSetting(
    key: string,
    dbOverride?: SQLiteAdapter,
  ): Promise<string | null> {
    const db = dbOverride ?? (await getDatabase());
    const row = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM app_settings WHERE key = ?',
      key,
    );
    return row?.value ?? null;
  },

  async setSetting(
    key: string,
    value: string,
    dbOverride?: SQLiteAdapter,
  ): Promise<void> {
    const db = dbOverride ?? (await getDatabase());
    const updatedAt = nowIsoUtc();
    await db.runAsync(
      `INSERT INTO app_settings (key, value, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
      key,
      value,
      updatedAt,
    );
  },

  async getLanguageCode(
    dbOverride?: SQLiteAdapter,
  ): Promise<SupportedLanguage | null> {
    const value = await settingsRepo.getSetting(KEY_LANGUAGE, dbOverride);
    if (value === 'en' || value === 'hi' || value === 'mr') {
      return value;
    }
    return null;
  },

  async setLanguageCode(
    code: SupportedLanguage,
    dbOverride?: SQLiteAdapter,
  ): Promise<void> {
    await settingsRepo.setSetting(KEY_LANGUAGE, code, dbOverride);
  },

  async isOnboardingCompleted(dbOverride?: SQLiteAdapter): Promise<boolean> {
    const value = await settingsRepo.getSetting(
      KEY_ONBOARDING_COMPLETED,
      dbOverride,
    );
    return value === '1';
  },

  async setOnboardingCompleted(
    completed: boolean,
    dbOverride?: SQLiteAdapter,
  ): Promise<void> {
    await settingsRepo.setSetting(
      KEY_ONBOARDING_COMPLETED,
      completed ? '1' : '0',
      dbOverride,
    );
  },

  async getLastSyncLabel(dbOverride?: SQLiteAdapter): Promise<string> {
    const value = await settingsRepo.getSetting(KEY_LAST_SYNC_AT, dbOverride);
    return value ?? 'today, 2 hours ago';
  },

  async setLastSyncLabel(
    label: string,
    dbOverride?: SQLiteAdapter,
  ): Promise<void> {
    await settingsRepo.setSetting(KEY_LAST_SYNC_AT, label, dbOverride);
  },
};
