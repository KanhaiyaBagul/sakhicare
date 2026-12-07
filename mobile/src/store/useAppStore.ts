import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { RegisterableRole, SupportedLanguage, UserRole } from '../types/navigation';

const LANGUAGE_STORAGE_KEY = 'sakhicare.language';

interface AppState {
  language: SupportedLanguage;
  languageHydrated: boolean;
  isOffline: boolean;
  selectedRegisterRole: RegisterableRole;
  activeUser: {
    identifier: string;
    role: UserRole;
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
  isOffline: true,
  selectedRegisterRole: 'teacher',
  activeUser: null,

  hydrateLanguage: async () => {
    try {
      const saved = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved === 'en' || saved === 'hi' || saved === 'mr') {
        set({ language: saved, languageHydrated: true });
        return saved;
      }
    } catch {
      // Fallback safely to default 'en' if storage is unavailable
    }
    set({ languageHydrated: true });
    return 'en';
  },

  setLanguage: async (lang) => {
    set({ language: lang });
    try {
      await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    } catch {
      // Non-fatal in preview/test environments
    }
  },

  setSelectedRegisterRole: (role) => set({ selectedRegisterRole: role }),

  loginDemoUser: (identifier, role) =>
    set({
      activeUser: {
        identifier: identifier.trim() || 'name@school.in',
        role,
      },
    }),

  logoutDemoUser: () => set({ activeUser: null }),
}));
