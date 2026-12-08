import { create } from 'zustand';
import type {
  RegisterableRole,
  SupportedLanguage,
  UserRole,
} from '../types/navigation';
import { initDatabase } from '../db/database';
import { settingsRepo } from '../db/repositories/settingsRepo';
import { sessionRepo } from '../db/repositories/sessionRepo';
import { generateUuidV4 } from '../db/types';

interface AppState {
  language: SupportedLanguage;
  languageHydrated: boolean;
  dbReady: boolean;
  isOffline: boolean;
  selectedRegisterRole: RegisterableRole;
  activeUser: {
    uid: string;
    identifier: string;
    role: UserRole;
    status: string;
  } | null;

  hydrateLanguage: () => Promise<SupportedLanguage>;
  setLanguage: (lang: SupportedLanguage) => Promise<void>;
  setSelectedRegisterRole: (role: RegisterableRole) => void;
  loginDemoUser: (identifier: string, role: UserRole) => void;
  logoutDemoUser: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  language: 'en',
  languageHydrated: false,
  dbReady: false,
  isOffline: true,
  selectedRegisterRole: 'teacher',
  activeUser: null,

  hydrateLanguage: async () => {
    try {
      await initDatabase();
      const [savedLang, savedSession] = await Promise.all([
        settingsRepo.getLanguageCode(),
        sessionRepo.getActiveSession(),
      ]);

      const resolvedLang: SupportedLanguage = savedLang ?? 'en';
      set({
        language: resolvedLang,
        languageHydrated: true,
        dbReady: true,
        activeUser: savedSession
          ? {
              uid: savedSession.uid,
              identifier: savedSession.identifier,
              role: savedSession.role as UserRole,
              status: savedSession.status,
            }
          : null,
      });
      return resolvedLang;
    } catch {
      set({ languageHydrated: true });
      return 'en';
    }
  },

  setLanguage: async (lang) => {
    set({ language: lang });
    try {
      await initDatabase();
      await settingsRepo.setLanguageCode(lang);
    } catch {
      // Non-fatal in test/preview environments without native SQLite
    }
  },

  setSelectedRegisterRole: (role) => set({ selectedRegisterRole: role }),

  loginDemoUser: (identifier, role) => {
    const cleanId = identifier.trim() || 'name@school.in';
    const uid = generateUuidV4();
    set({
      activeUser: {
        uid,
        identifier: cleanId,
        role,
        status: 'active',
      },
    });
    void initDatabase()
      .then(() =>
        sessionRepo.saveSession({
          uid,
          identifier: cleanId,
          role,
          status: 'active',
        }),
      )
      .catch(() => undefined);
  },

  logoutDemoUser: () => {
    set({ activeUser: null });
    void initDatabase()
      .then(() => sessionRepo.clearSession())
      .catch(() => undefined);
  },
}));
