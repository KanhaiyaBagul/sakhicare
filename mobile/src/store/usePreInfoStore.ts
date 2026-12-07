import { create } from 'zustand';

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

  setStudentDraft: (draft: StudentRegistrationDraft) => void;
  setPeriodDuration: (days: number) => void;
  selectPeriodDurationDefault: () => void;
  selectPreMenarche: () => void;
  setCycleLength: (days: number) => void;
  selectCycleLengthDefault: () => void;
  setLmpDate: (isoDate: string) => void;
  selectLmpUnknown: () => void;
  resetPreInfo: () => void;
}

export const PERIOD_DURATION_MIN = 1;
export const PERIOD_DURATION_MAX = 15;
export const PERIOD_DURATION_DEFAULT = 5;

export const CYCLE_LENGTH_MIN = 15;
export const CYCLE_LENGTH_MAX = 60;
export const CYCLE_LENGTH_DEFAULT = 28;

export const usePreInfoStore = create<PreInfoState>((set) => ({
  studentDraft: null,
  periodDurationDays: PERIOD_DURATION_DEFAULT,
  periodDurationIsDefault: false,
  menarcheStarted: true,
  cycleLengthDays: CYCLE_LENGTH_DEFAULT,
  cycleLengthIsDefault: false,
  lmpDate: null,
  lmpUnknown: false,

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
    }),
}));
