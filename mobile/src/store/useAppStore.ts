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

export interface ActiveUserSession {
  uid: string;
  identifier: string;
  role: UserRole;
  status: string;
  schoolId?: string | null;
}

interface AppState {
  language: SupportedLanguage;
  languageHydrated: boolean;
  dbReady: boolean;
  isOffline: boolean;
  selectedRegisterRole: RegisterableRole;
  activeUser: ActiveUserSession | null;

  hydrateLanguage: () => Promise<SupportedLanguage>;
  setLanguage: (lang: SupportedLanguage) => Promise<void>;
  setIsOffline: (offline: boolean) => void;
  setSelectedRegisterRole: (role: RegisterableRole) => void;
  setAuthenticatedUser: (user: ActiveUserSession) => void;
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
              schoolId: savedSession.school_id,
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

  setIsOffline: (offline) => set({ isOffline: offline }),

  setSelectedRegisterRole: (role) => set({ selectedRegisterRole: role }),

  setAuthenticatedUser: (user) => set({ activeUser: user }),

  loginDemoUser: (identifier, role) => {
    const cleanId = identifier.trim() || 'name@school.in';
    const uid = generateUuidV4();
    set({
      activeUser: {
        uid,
        identifier: cleanId,
        role,
        status: 'active',
        schoolId: 'zp-high-school',
      },
    });
    void initDatabase()
      .then(() =>
        sessionRepo.saveSession({
          uid,
          identifier: cleanId,
          role,
          schoolId: 'zp-high-school',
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
