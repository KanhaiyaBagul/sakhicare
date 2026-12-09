import { create } from 'zustand';
import type { RiskLevel } from '../types/navigation';
import { initDatabase } from '../db/database';
import { clinicalRepo } from '../db/repositories/clinicalRepo';
import { syncService } from '../services/syncService';
import {
  ASSIGNED_SCHOOLS,
  FAQ_ANSWERS,
  INITIAL_FOLLOWUPS,
  INITIAL_KNOW_MORE,
  INITIAL_REPORTS,
  INITIAL_STUDENTS,
  INITIAL_USERS,
  type AssignedSchool,
  type DietaryHabit,
  type FollowUpItem,
  type HealthReportItem,
  type IronIntake,
  type KnowMoreMessage,
  type ManagedUser,
  type MenstrualFlow,
  type StudentRecord,
  type SyncPendingItem,
} from '../db/seedData';
import { generateUuidV4 } from '../db/types';

export type {
  AccountStatus,
  AssignedSchool,
  DietaryHabit,
  FollowUpItem,
  FollowUpStatus,
  HealthReportItem,
  IronIntake,
  KnowMoreMessage,
  ManagedUser,
  MenstrualFlow,
  StudentRecord,
  SyncPendingItem,
} from '../db/seedData';

export interface StudentWizardDraft {
  name: string;
  studentId: string;
  age: string;
  className: string;
  section: string;
  school: string;
  guardianContact: string;
  lastPeriodDate: string;
  cycleLengthDays: string;
  periodDurationDays: string;
  flow: MenstrualFlow;
  irregularPeriods: boolean;
  menstrualSymptoms: string[];
  reportedSymptoms: string[];
  medicalHistory: string;
  hemoglobin: string;
  dietaryHabit: DietaryHabit;
  ironIntake: IronIntake;
  nutritionalPatterns: string;
  lifestyleNotes: string;
}

const DEFAULT_WIZARD_DRAFT: StudentWizardDraft = {
  name: '',
  studentId: '1065',
  age: '14',
  className: '8',
  section: 'B',
  school: 'Z.P. High School',
  guardianContact: '',
  lastPeriodDate: '12 / 11 / 2026',
  cycleLengthDays: '28',
  periodDurationDays: '5',
  flow: 'Normal',
  irregularPeriods: false,
  menstrualSymptoms: [],
  reportedSymptoms: [],
  medicalHistory: 'None reported',
  hemoglobin: '',
  dietaryHabit: 'Mixed',
  ironIntake: 'Weekly',
  nutritionalPatterns: '',
  lifestyleNotes: '',
};

/**
 * Deterministic preliminary anemia screening evaluator (runs locally offline).
 * Never imputes missing hemoglobin; enforces clinical red-flag safety floor.
 */
export function evaluateLocalRisk(draft: {
  flow: MenstrualFlow;
  irregularPeriods: boolean;
  reportedSymptoms: string[];
  ironIntake: IronIntake;
  hemoglobin: number | null;
}): { riskLevel: RiskLevel; contributingFactors: string[] } {
  const factors: string[] = [];
  let score = 0;

  if (draft.hemoglobin !== null) {
    if (draft.hemoglobin < 8.0) {
      factors.push(`Measured Hb < 8.0 g/dL (${draft.hemoglobin} g/dL)`);
      score += 5;
    } else if (draft.hemoglobin < 11.0) {
      factors.push(`Low Hemoglobin (${draft.hemoglobin} g/dL)`);
      score += 3;
    } else if (draft.hemoglobin < 12.0) {
      factors.push(`Borderline Hemoglobin (${draft.hemoglobin} g/dL)`);
      score += 1;
    }
  } else {
    factors.push('Hemoglobin not recorded');
  }

  if (draft.flow === 'Heavy') {
    factors.push('Heavy menstrual flow');
    score += 2;
  }
  if (draft.irregularPeriods) {
    factors.push('Irregular menstrual cycles');
    score += 1;
  }
  if (draft.reportedSymptoms.length >= 2) {
    factors.push(
      `${draft.reportedSymptoms.slice(0, 2).join(' and ')} reported`,
    );
    score += 2;
  } else if (draft.reportedSymptoms.length === 1) {
    factors.push(`${draft.reportedSymptoms[0]} reported`);
    score += 1;
  }

  if (draft.ironIntake === 'Rarely') {
    factors.push('Low iron-rich food intake');
    score += 2;
  }

  const severeRedFlag =
    (draft.hemoglobin !== null && draft.hemoglobin < 8.0) ||
    (draft.flow === 'Heavy' &&
      draft.reportedSymptoms.includes('Breathlessness') &&
      draft.reportedSymptoms.includes('Pale skin'));

  const riskLevel: RiskLevel =
    severeRedFlag || score >= 5
      ? 'High'
      : score >= 2
        ? 'Medium'
        : 'Low';

  if (factors.length === 0) {
    factors.push('No major anemia risk indicators reported');
  }

  return { riskLevel, contributingFactors: factors };
}

function persistInBackground(task: () => Promise<void>): void {
  void initDatabase()
    .then(task)
    .catch(() => undefined);
}

interface ClinicalState {
  hydrated: boolean;
  students: StudentRecord[];
  followUps: FollowUpItem[];
  reports: HealthReportItem[];
  pendingSyncItems: SyncPendingItem[];
  syncedCount: number;
  lastSyncLabel: string;
  managedUsers: ManagedUser[];
  assignedSchools: AssignedSchool[];
  knowMoreMessages: KnowMoreMessage[];
  wizardDraft: StudentWizardDraft;

  hydrateFromDb: () => Promise<void>;
  updateWizardDraft: (patch: Partial<StudentWizardDraft>) => void;
  resetWizardDraft: () => void;
  saveWizardStudent: () => StudentRecord;
  rerunAssessment: (studentId: string) => RiskLevel;
  addFollowUpForStudent: (studentId: string) => void;
  markFollowUpDone: (followUpId: string) => void;
  addFollowUpNote: (followUpId: string, note: string) => void;
  generateReportForStudent: (studentId?: string) => HealthReportItem;
  simulateSyncNow: () => void;
  askKnowMore: (question: string, isOffline: boolean) => void;
  approveUser: (userId: string) => void;
  toggleBlockUser: (userId: string) => void;
  assignUserScope: (userId: string, assignment: string) => void;
}

export const useClinicalStore = create<ClinicalState>((set, get) => ({
  hydrated: false,
  students: INITIAL_STUDENTS,
  followUps: INITIAL_FOLLOWUPS,
  reports: INITIAL_REPORTS,
  pendingSyncItems: [
    { id: 'sy-1', label: 'New student: Isha Pawar', status: 'Waiting' },
    { id: 'sy-2', label: 'Health record: A. Patil', status: 'Waiting' },
    { id: 'sy-3', label: 'Follow-up note: S. Jadhav', status: 'Waiting' },
  ],
  syncedCount: 119,
  lastSyncLabel: 'today, 2 hours ago',
  managedUsers: INITIAL_USERS,
  assignedSchools: ASSIGNED_SCHOOLS,
  knowMoreMessages: INITIAL_KNOW_MORE,
  wizardDraft: { ...DEFAULT_WIZARD_DRAFT },

  hydrateFromDb: async () => {
    try {
      await initDatabase();
      const snapshot = await clinicalRepo.loadClinicalSnapshot();
      set({
        hydrated: true,
        students: snapshot.students,
        followUps: snapshot.followUps,
        reports: snapshot.reports,
        managedUsers: snapshot.managedUsers,
        pendingSyncItems: snapshot.pendingSyncItems,
        syncedCount: snapshot.syncedCount,
        lastSyncLabel: snapshot.lastSyncLabel,
      });
    } catch {
      set({ hydrated: true });
    }
  },

  updateWizardDraft: (patch) =>
    set((s) => ({
      wizardDraft: { ...s.wizardDraft, ...patch },
    })),

  resetWizardDraft: () =>
    set((s) => ({
      wizardDraft: {
        ...DEFAULT_WIZARD_DRAFT,
        studentId: String(1065 + s.students.length),
      },
    })),

  saveWizardStudent: () => {
    const { wizardDraft, students, pendingSyncItems } = get();
    const parsedHb = wizardDraft.hemoglobin.trim()
      ? Number(wizardDraft.hemoglobin.trim())
      : null;
    const validHb =
      parsedHb !== null && Number.isFinite(parsedHb) ? parsedHb : null;

    const { riskLevel, contributingFactors } = evaluateLocalRisk({
      flow: wizardDraft.flow,
      irregularPeriods: wizardDraft.irregularPeriods,
      reportedSymptoms: wizardDraft.reportedSymptoms,
      ironIntake: wizardDraft.ironIntake,
      hemoglobin: validHb,
    });

    const externalId =
      wizardDraft.studentId.trim() || String(1070 + students.length);
    const newStudent: StudentRecord = {
      id: generateUuidV4(),
      externalId,
      name: wizardDraft.name.trim() || 'New Student',
      age: Number(wizardDraft.age) || 14,
      classSection: `${wizardDraft.className.trim() || '8'}-${wizardDraft.section.trim() || 'B'}`,
      school: wizardDraft.school.trim() || 'Z.P. High School',
      guardianContact: wizardDraft.guardianContact.trim() || 'Not provided',
      lastPeriodDate: wizardDraft.lastPeriodDate.trim() || 'Not recorded',
      cycleLengthDays: Number(wizardDraft.cycleLengthDays) || 28,
      periodDurationDays: Number(wizardDraft.periodDurationDays) || 5,
      flow: wizardDraft.flow,
      irregularPeriods: wizardDraft.irregularPeriods,
      menstrualSymptoms: wizardDraft.menstrualSymptoms,
      reportedSymptoms: wizardDraft.reportedSymptoms,
      medicalHistory: wizardDraft.medicalHistory.trim() || 'None reported',
      hemoglobin: validHb,
      dietaryHabit: wizardDraft.dietaryHabit,
      ironIntake: wizardDraft.ironIntake,
      nutritionalPatterns:
        wizardDraft.nutritionalPatterns.trim() || 'Not specified',
      lifestyleNotes: wizardDraft.lifestyleNotes.trim() || 'None',
      riskLevel,
      contributingFactors,
      screenedOn: '07 Dec 2026',
    };

    set({
      students: [newStudent, ...students],
      pendingSyncItems: [
        {
          id: generateUuidV4(),
          label: `New student: ${newStudent.name}`,
          status: 'Waiting',
        },
        ...pendingSyncItems,
      ],
      wizardDraft: {
        ...DEFAULT_WIZARD_DRAFT,
        studentId: String(1066 + students.length),
      },
    });

    persistInBackground(() =>
      clinicalRepo.saveStudentWithBaselineAndScreening(newStudent),
    );

    return newStudent;
  },

  rerunAssessment: (studentId) => {
    const student = get().students.find((s) => s.id === studentId);
    if (!student) return 'Low';
    const { riskLevel, contributingFactors } = evaluateLocalRisk({
      flow: student.flow,
      irregularPeriods: student.irregularPeriods,
      reportedSymptoms: student.reportedSymptoms,
      ironIntake: student.ironIntake,
      hemoglobin: student.hemoglobin,
    });
    const updatedStudent: StudentRecord = {
      ...student,
      riskLevel,
      contributingFactors,
    };

    set((state) => ({
      students: state.students.map((s) =>
        s.id === studentId ? updatedStudent : s,
      ),
      pendingSyncItems: [
        {
          id: generateUuidV4(),
          label: `Risk screening: ${updatedStudent.name} (${riskLevel})`,
          status: 'Waiting',
        },
        ...state.pendingSyncItems,
      ],
    }));

    persistInBackground(() => clinicalRepo.appendScreening(updatedStudent));
    return riskLevel;
  },

  addFollowUpForStudent: (studentId) => {
    const { students, followUps, pendingSyncItems } = get();
    const student = students.find((s) => s.id === studentId);
    if (!student) return;
    if (
      followUps.some(
        (f) => f.studentId === studentId && f.status !== 'Completed',
      )
    ) {
      return;
    }
    const newItem: FollowUpItem = {
      id: generateUuidV4(),
      studentId: student.id,
      studentName: student.name,
      riskLevel: student.riskLevel,
      action:
        student.riskLevel === 'High'
          ? 'Refer to PHC'
          : 'Re-screen in 4 weeks',
      dueDate: 'Due 15 Dec',
      status: 'Pending',
      notes: [],
    };
    set({
      followUps: [newItem, ...followUps],
      pendingSyncItems: [
        {
          id: generateUuidV4(),
          label: `Follow-up: ${student.name}`,
          status: 'Waiting',
        },
        ...pendingSyncItems,
      ],
    });

    persistInBackground(() => clinicalRepo.insertFollowUp(newItem));
  },

  markFollowUpDone: (followUpId) => {
    set((state) => ({
      followUps: state.followUps.map((f) =>
        f.id === followUpId ? { ...f, status: 'Completed' } : f,
      ),
      pendingSyncItems: [
        {
          id: generateUuidV4(),
          label: 'Follow-up marked Completed',
          status: 'Waiting',
        },
        ...state.pendingSyncItems,
      ],
    }));

    persistInBackground(() =>
      clinicalRepo.updateFollowUpStatus(followUpId, 'Completed'),
    );
  },

  addFollowUpNote: (followUpId, note) => {
    if (!note.trim()) return;
    const target = get().followUps.find((f) => f.id === followUpId);
    const updatedNotes = [...(target?.notes ?? []), note.trim()];

    set((state) => ({
      followUps: state.followUps.map((f) =>
        f.id === followUpId ? { ...f, notes: updatedNotes } : f,
      ),
      pendingSyncItems: [
        {
          id: generateUuidV4(),
          label: 'Follow-up note updated',
          status: 'Waiting',
        },
        ...state.pendingSyncItems,
      ],
    }));

    persistInBackground(() =>
      clinicalRepo.updateFollowUpNotes(followUpId, updatedNotes),
    );
  },

  generateReportForStudent: (studentId) => {
    const { students, reports, pendingSyncItems } = get();
    const student = studentId
      ? students.find((s) => s.id === studentId)
      : undefined;

    const newReport: HealthReportItem = student
      ? {
          id: generateUuidV4(),
          title: student.name,
          subtitle: `Screened ${student.screenedOn}`,
          studentId: student.id,
          riskLevel: student.riskLevel,
          createdAt: '07 Dec 2026',
          summaryText: `Student ID: ${student.externalId} | Class ${student.classSection} | ${student.school}\nMenstrual: Last period ${student.lastPeriodDate}, ${student.cycleLengthDays}d cycle, ${student.periodDurationDays}d duration, ${student.flow} flow\nSymptoms: ${student.reportedSymptoms.join(', ') || 'None'}\nNutrition: ${student.dietaryHabit} diet, iron-rich food ${student.ironIntake}\nHemoglobin: ${student.hemoglobin !== null ? `${student.hemoglobin} g/dL` : 'Not recorded'}\nRisk Category: ${student.riskLevel} Risk\nDisclaimer: Preliminary screening indicator only — not a medical diagnosis.`,
        }
      : {
          id: generateUuidV4(),
          title: 'School Screening Summary',
          subtitle: 'Generated 07 Dec 2026',
          createdAt: '07 Dec 2026',
          summaryText: `Total local student profiles: ${students.length}\nHigh Risk: ${students.filter((s) => s.riskLevel === 'High').length}\nMedium Risk: ${students.filter((s) => s.riskLevel === 'Medium').length}\nLow Risk: ${students.filter((s) => s.riskLevel === 'Low').length}\nDisclaimer: Preliminary screening summary only.`,
        };

    set({
      reports: [newReport, ...reports],
      pendingSyncItems: [
        {
          id: generateUuidV4(),
          label: `Report: ${newReport.title}`,
          status: 'Waiting',
        },
        ...pendingSyncItems,
      ],
    });

    persistInBackground(() => clinicalRepo.insertReport(newReport));
    return newReport;
  },

  simulateSyncNow: () => {
    set((state) => {
      const waitingCount = state.pendingSyncItems.filter(
        (i) => i.status === 'Waiting',
      ).length;
      return {
        pendingSyncItems: [],
        syncedCount: state.syncedCount + waitingCount,
        lastSyncLabel: 'just now',
      };
    });

    persistInBackground(async () => {
      await clinicalRepo.markOutboxSynced();
    });
  },

  askKnowMore: (question, isOffline) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    const matchedKey = Object.keys(FAQ_ANSWERS).find((k) =>
      trimmed.toLowerCase().includes(k.toLowerCase().split(' ')[0]),
    );
    const answer = isOffline
      ? matchedKey
        ? `${FAQ_ANSWERS[matchedKey]} (Offline saved guide)`
        : 'Queued for online RAG assistant. Meanwhile, review saved nutrition and hygiene tips.'
      : matchedKey
        ? FAQ_ANSWERS[matchedKey]
        : 'Iron-rich foods (spinach, lentils, jaggery, dates) paired with vitamin C (lemon, amla) support healthy hemoglobin. Seek PHC advice for persistent fatigue or heavy bleeding.';

    set((state) => ({
      knowMoreMessages: [
        ...state.knowMoreMessages,
        {
          id: generateUuidV4(),
          question: trimmed,
          answer,
          sourceNote: isOffline
            ? 'Offline • Saved guidance / queued'
            : 'Answered from trusted sources',
          queuedOffline: isOffline,
        },
      ],
    }));
  },

  approveUser: (userId) => {
    const target = get().managedUsers.find((u) => u.id === userId);
    if (!target) return;
    const updated: ManagedUser = {
      ...target,
      status: 'Active',
      assignment:
        target.role === 'Teacher' ? 'Z.P. High School (8-B)' : 'PHC Karjat',
    };
    set((state) => ({
      managedUsers: state.managedUsers.map((u) =>
        u.id === userId ? updated : u,
      ),
    }));
    persistInBackground(async () => {
      await clinicalRepo.updateManagedUser(updated);
      await syncService.pushAdminUserApproval(updated);
    });
  },

  toggleBlockUser: (userId) => {
    const target = get().managedUsers.find((u) => u.id === userId);
    if (!target) return;
    const updated: ManagedUser = {
      ...target,
      status: target.status === 'Blocked' ? 'Active' : 'Blocked',
      assignment: target.status === 'Blocked' ? 'Re-activated' : 'Suspended',
    };
    set((state) => ({
      managedUsers: state.managedUsers.map((u) =>
        u.id === userId ? updated : u,
      ),
    }));
    persistInBackground(async () => {
      await clinicalRepo.updateManagedUser(updated);
      await syncService.pushAdminUserApproval(updated);
    });
  },

  assignUserScope: (userId, assignment) => {
    const target = get().managedUsers.find((u) => u.id === userId);
    if (!target) return;
    const updated: ManagedUser = {
      ...target,
      assignment,
      status: 'Active',
    };
    set((state) => ({
      managedUsers: state.managedUsers.map((u) =>
        u.id === userId ? updated : u,
      ),
    }));
    persistInBackground(async () => {
      await clinicalRepo.updateManagedUser(updated);
      await syncService.pushAdminUserApproval(updated);
    });
  },
}));
