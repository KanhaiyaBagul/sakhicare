import { create } from 'zustand';
import { initDatabase } from '../db/database';
import { menstrualRepo } from '../db/repositories/menstrualRepo';
import { settingsRepo } from '../db/repositories/settingsRepo';
import { generateUuidV4, type MenstrualBaselineRow } from '../db/types';

export interface StudentRegistrationDraft {
  fullName: string;
  studentId: string;
  classSection: string;
  school: string;
  guardianContact: string;
}

interface PreInfoState {
  studentDraft: StudentRegistrationDraft | null;
  periodDurationDays: number;
  periodDurationIsDefault: boolean;
  menarcheStarted: boolean;
  cycleLengthDays: number;
  cycleLengthIsDefault: boolean;
  lmpDate: string | null; // ISO YYYY-MM-DD or null
  lmpUnknown: boolean;
  lastSavedBaselineId: string | null;

  setStudentDraft: (draft: StudentRegistrationDraft) => void;
  setPeriodDuration: (days: number) => void;
  selectPeriodDurationDefault: () => void;
  selectPreMenarche: () => void;
  setCycleLength: (days: number) => void;
  selectCycleLengthDefault: () => void;
  setLmpDate: (isoDate: string) => void;
  selectLmpUnknown: () => void;
  isLastPeriodValid: () => boolean;
  commitToSqlite: (
    studentIdOverride?: string,
  ) => Promise<MenstrualBaselineRow | null>;
  resetPreInfo: () => void;
}

export const PERIOD_DURATION_MIN = 1;
export const PERIOD_DURATION_MAX = 15;
export const PERIOD_DURATION_DEFAULT = 5;

export const CYCLE_LENGTH_MIN = 15;
export const CYCLE_LENGTH_MAX = 60;
export const CYCLE_LENGTH_DEFAULT = 28;

export const usePreInfoStore = create<PreInfoState>((set, get) => ({
  studentDraft: null,
  periodDurationDays: PERIOD_DURATION_DEFAULT,
  periodDurationIsDefault: false,
  menarcheStarted: true,
  cycleLengthDays: CYCLE_LENGTH_DEFAULT,
  cycleLengthIsDefault: false,
  lmpDate: null,
  lmpUnknown: false,
  lastSavedBaselineId: null,

  setStudentDraft: (draft) => set({ studentDraft: draft }),

  setPeriodDuration: (days) =>
    set({
      periodDurationDays: Math.min(
        PERIOD_DURATION_MAX,
        Math.max(PERIOD_DURATION_MIN, days),
      ),
      periodDurationIsDefault: false,
      menarcheStarted: true,
    }),

  selectPeriodDurationDefault: () =>
    set({
      periodDurationDays: PERIOD_DURATION_DEFAULT,
      periodDurationIsDefault: true,
      menarcheStarted: true,
    }),

  selectPreMenarche: () =>
    set({
      menarcheStarted: false,
      lmpDate: null,
      lmpUnknown: true,
    }),

  setCycleLength: (days) =>
    set({
      cycleLengthDays: Math.min(
        CYCLE_LENGTH_MAX,
        Math.max(CYCLE_LENGTH_MIN, days),
      ),
      cycleLengthIsDefault: false,
    }),

  selectCycleLengthDefault: () =>
    set({
      cycleLengthDays: CYCLE_LENGTH_DEFAULT,
      cycleLengthIsDefault: true,
    }),

  setLmpDate: (isoDate) =>
    set({
      lmpDate: isoDate,
      lmpUnknown: false,
    }),

  selectLmpUnknown: () =>
    set({
      lmpDate: null,
      lmpUnknown: true,
    }),

  isLastPeriodValid: () => {
    const state = get();
    return Boolean(state.lmpDate) || state.lmpUnknown;
  },

  commitToSqlite: async (studentIdOverride) => {
    const state = get();
    const resolvedStudentId =
      studentIdOverride ??
      state.studentDraft?.studentId ??
      generateUuidV4();

    try {
      await initDatabase();
      const saved = await menstrualRepo.saveBaseline({
        studentId: resolvedStudentId,
        menarcheStarted: state.menarcheStarted,
        periodDurationDays: state.periodDurationDays,
        periodDurationIsDefault: state.periodDurationIsDefault,
        cycleLengthDays: state.cycleLengthDays,
        cycleLengthIsDefault: state.cycleLengthIsDefault,
        lmpDate: state.lmpDate,
        lmpUnknown: state.lmpUnknown,
      });
      await settingsRepo.setOnboardingCompleted(true);
      set({ lastSavedBaselineId: saved.id });
      return saved;
    } catch {
      return null;
    }
  },

  resetPreInfo: () =>
    set({
      studentDraft: null,
      periodDurationDays: PERIOD_DURATION_DEFAULT,
      periodDurationIsDefault: false,
      menarcheStarted: true,
      cycleLengthDays: CYCLE_LENGTH_DEFAULT,
      cycleLengthIsDefault: false,
      lmpDate: null,
      lmpUnknown: false,
      lastSavedBaselineId: null,
    }),
}));
