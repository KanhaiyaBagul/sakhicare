import { create } from 'zustand';
import type { RiskLevel } from '../types/navigation';

export type MenstrualFlow = 'Light' | 'Normal' | 'Heavy';
export type DietaryHabit = 'Vegetarian' | 'Mixed' | 'Vegan';
export type IronIntake = 'Rarely' | 'Weekly' | 'Daily';
export type FollowUpStatus = 'Pending' | 'Scheduled' | 'Completed';
export type AccountStatus = 'Active' | 'Pending' | 'Blocked';

export interface StudentRecord {
  id: string;
  name: string;
  age: number;
  classSection: string; // e.g. "8-B"
  school: string;
  guardianContact: string;
  lastPeriodDate: string;
  cycleLengthDays: number;
  periodDurationDays: number;
  flow: MenstrualFlow;
  irregularPeriods: boolean;
  menstrualSymptoms: string[];
  reportedSymptoms: string[];
  medicalHistory: string;
  hemoglobin: number | null; // Never fabricated if absent
  dietaryHabit: DietaryHabit;
  ironIntake: IronIntake;
  nutritionalPatterns: string;
  lifestyleNotes: string;
  riskLevel: RiskLevel;
  contributingFactors: string[];
  screenedOn: string;
}

export interface FollowUpItem {
  id: string;
  studentId: string;
  studentName: string;
  riskLevel: RiskLevel;
  action: string;
  dueDate: string;
  status: FollowUpStatus;
  notes: string[];
}

export interface HealthReportItem {
  id: string;
  title: string;
  subtitle: string;
  studentId?: string;
  riskLevel?: RiskLevel;
  createdAt: string;
  summaryText: string;
}

export interface SyncPendingItem {
  id: string;
  label: string;
  status: 'Waiting' | 'Synced';
}

export interface ManagedUser {
  id: string;
  name: string;
  role: 'Teacher' | 'Healthcare Worker';
  assignment: string;
  status: AccountStatus;
}

export interface AssignedSchool {
  id: string;
  name: string;
  studentCount: number;
}

export interface KnowMoreMessage {
  id: string;
  question: string;
  answer: string;
  sourceNote: string;
  queuedOffline?: boolean;
}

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

const INITIAL_STUDENTS: StudentRecord[] = [
  {
    id: '1042',
    name: 'Ananya Patil',
    age: 14,
    classSection: '8-B',
    school: 'Z.P. High School',
    guardianContact: '+91 9823012345',
    lastPeriodDate: '12 Nov 2026',
    cycleLengthDays: 28,
    periodDurationDays: 5,
    flow: 'Heavy',
    irregularPeriods: true,
    menstrualSymptoms: ['Cramps', 'Back pain'],
    reportedSymptoms: ['Fatigue', 'Weakness', 'Dizziness'],
    medicalHistory: 'None reported',
    hemoglobin: null,
    dietaryHabit: 'Mixed',
    ironIntake: 'Rarely',
    nutritionalPatterns: 'Skips breakfast',
    lifestyleNotes: 'Walks 2 km to school',
    riskLevel: 'High',
    contributingFactors: [
      'Heavy menstrual flow',
      'Fatigue and dizziness',
      'Low iron-rich food intake',
      'Hemoglobin not recorded',
    ],
    screenedOn: '05 Dec 2026',
  },
  {
    id: '1043',
    name: 'Sneha Jadhav',
    age: 14,
    classSection: '8-B',
    school: 'Z.P. High School',
    guardianContact: '+91 9823012346',
    lastPeriodDate: '09 Nov 2026',
    cycleLengthDays: 30,
    periodDurationDays: 5,
    flow: 'Normal',
    irregularPeriods: false,
    menstrualSymptoms: ['Cramps'],
    reportedSymptoms: ['Fatigue'],
    medicalHistory: 'None reported',
    hemoglobin: 10.6,
    dietaryHabit: 'Vegetarian',
    ironIntake: 'Weekly',
    nutritionalPatterns: 'Low leafy greens',
    lifestyleNotes: 'Regular school attendance',
    riskLevel: 'Medium',
    contributingFactors: [
      'Mild fatigue reported',
      'Borderline Hb (10.6 g/dL)',
      'Weekly iron-rich food intake',
    ],
    screenedOn: '05 Dec 2026',
  },
  {
    id: '1051',
    name: 'Riya Kulkarni',
    age: 15,
    classSection: '9-A',
    school: 'Z.P. High School',
    guardianContact: '+91 9823012347',
    lastPeriodDate: '04 Nov 2026',
    cycleLengthDays: 28,
    periodDurationDays: 4,
    flow: 'Normal',
    irregularPeriods: false,
    menstrualSymptoms: [],
    reportedSymptoms: [],
    medicalHistory: 'None reported',
    hemoglobin: 12.4,
    dietaryHabit: 'Mixed',
    ironIntake: 'Daily',
    nutritionalPatterns: 'Balanced meals',
    lifestyleNotes: 'Active in sports',
    riskLevel: 'Low',
    contributingFactors: [
      'Normal menstrual flow',
      'Daily iron-rich diet',
      'Healthy Hb (12.4 g/dL)',
    ],
    screenedOn: '02 Dec 2026',
  },
  {
    id: '1055',
    name: 'Pooja Shinde',
    age: 15,
    classSection: '9-A',
    school: 'Z.P. High School',
    guardianContact: '+91 9823012348',
    lastPeriodDate: '15 Nov 2026',
    cycleLengthDays: 34,
    periodDurationDays: 6,
    flow: 'Normal',
    irregularPeriods: true,
    menstrualSymptoms: ['Back pain'],
    reportedSymptoms: ['Weakness'],
    medicalHistory: 'None reported',
    hemoglobin: null,
    dietaryHabit: 'Vegetarian',
    ironIntake: 'Rarely',
    nutritionalPatterns: 'Irregular lunch',
    lifestyleNotes: 'Needs diet counseling',
    riskLevel: 'Medium',
    contributingFactors: [
      'Irregular cycle length (34 days)',
      'Weakness reported',
      'Low iron-rich food intake',
    ],
    screenedOn: '04 Dec 2026',
  },
  {
    id: '1060',
    name: 'Kavya More',
    age: 13,
    classSection: '8-B',
    school: 'Z.P. High School',
    guardianContact: '+91 9823012349',
    lastPeriodDate: '18 Nov 2026',
    cycleLengthDays: 29,
    periodDurationDays: 4,
    flow: 'Light',
    irregularPeriods: false,
    menstrualSymptoms: [],
    reportedSymptoms: [],
    medicalHistory: 'None reported',
    hemoglobin: 12.1,
    dietaryHabit: 'Mixed',
    ironIntake: 'Daily',
    nutritionalPatterns: 'Regular meals',
    lifestyleNotes: 'No complaints',
    riskLevel: 'Low',
    contributingFactors: ['No anemia symptoms reported', 'Daily iron intake'],
    screenedOn: '01 Dec 2026',
  },
  {
    id: '1062',
    name: 'Isha Pawar',
    age: 15,
    classSection: '9-A',
    school: 'Z.P. High School',
    guardianContact: '+91 9823012350',
    lastPeriodDate: '11 Nov 2026',
    cycleLengthDays: 26,
    periodDurationDays: 7,
    flow: 'Heavy',
    irregularPeriods: true,
    menstrualSymptoms: ['Cramps', 'Headache'],
    reportedSymptoms: ['Fatigue', 'Dizziness', 'Pale skin', 'Breathlessness'],
    medicalHistory: 'Prior anemia episode',
    hemoglobin: 7.8,
    dietaryHabit: 'Vegetarian',
    ironIntake: 'Rarely',
    nutritionalPatterns: 'Skips breakfast',
    lifestyleNotes: 'Urgent PHC referral recommended',
    riskLevel: 'High',
    contributingFactors: [
      'Measured Hb < 8.0 g/dL (7.8 g/dL)',
      'Heavy menstrual flow (7 days)',
      'Pale skin & breathlessness',
      'Low iron-rich food intake',
    ],
    screenedOn: '05 Dec 2026',
  },
  {
    id: '2011',
    name: 'Meera Gaikwad',
    age: 15,
    classSection: '9-C',
    school: 'Shivaji Vidyalaya',
    guardianContact: '+91 9823012351',
    lastPeriodDate: '10 Nov 2026',
    cycleLengthDays: 25,
    periodDurationDays: 7,
    flow: 'Heavy',
    irregularPeriods: true,
    menstrualSymptoms: ['Cramps'],
    reportedSymptoms: ['Fatigue', 'Dizziness'],
    medicalHistory: 'None reported',
    hemoglobin: 8.6,
    dietaryHabit: 'Mixed',
    ironIntake: 'Rarely',
    nutritionalPatterns: 'Low iron intake',
    lifestyleNotes: 'Follow-up scheduled',
    riskLevel: 'High',
    contributingFactors: ['Heavy menstrual flow', 'Fatigue & dizziness', 'Hb 8.6 g/dL'],
    screenedOn: '04 Dec 2026',
  },
  {
    id: '3018',
    name: 'Tanvi Salunke',
    age: 14,
    classSection: '8-A',
    school: 'Govt. Girls School',
    guardianContact: '+91 9823012352',
    lastPeriodDate: '08 Nov 2026',
    cycleLengthDays: 27,
    periodDurationDays: 6,
    flow: 'Heavy',
    irregularPeriods: false,
    menstrualSymptoms: ['Back pain'],
    reportedSymptoms: ['Weakness', 'Pale skin'],
    medicalHistory: 'None reported',
    hemoglobin: null,
    dietaryHabit: 'Vegetarian',
    ironIntake: 'Rarely',
    nutritionalPatterns: 'Skips morning meal',
    lifestyleNotes: 'Referred to PHC',
    riskLevel: 'High',
    contributingFactors: ['Heavy menstrual flow', 'Pale skin & weakness', 'Hemoglobin not recorded'],
    screenedOn: '03 Dec 2026',
  },
  {
    id: '2024',
    name: 'Nisha Rane',
    age: 14,
    classSection: '8-B',
    school: 'Shivaji Vidyalaya',
    guardianContact: '+91 9823012353',
    lastPeriodDate: '14 Nov 2026',
    cycleLengthDays: 24,
    periodDurationDays: 7,
    flow: 'Heavy',
    irregularPeriods: true,
    menstrualSymptoms: ['Cramps', 'Headache'],
    reportedSymptoms: ['Fatigue', 'Breathlessness'],
    medicalHistory: 'None reported',
    hemoglobin: 8.9,
    dietaryHabit: 'Mixed',
    ironIntake: 'Rarely',
    nutritionalPatterns: 'Irregular meals',
    lifestyleNotes: 'Needs PHC review',
    riskLevel: 'High',
    contributingFactors: ['Heavy menstrual flow', 'Fatigue & breathlessness', 'Hb 8.9 g/dL'],
    screenedOn: '03 Dec 2026',
  },
];

const INITIAL_FOLLOWUPS: FollowUpItem[] = [
  {
    id: 'fu-1',
    studentId: '1042',
    studentName: 'Ananya Patil',
    riskLevel: 'High',
    action: 'Refer to PHC',
    dueDate: 'Due 10 Dec',
    status: 'Pending',
    notes: ['Guardian informed to visit PHC Karjat for Hb test.'],
  },
  {
    id: 'fu-2',
    studentId: '1062',
    studentName: 'Isha Pawar',
    riskLevel: 'High',
    action: 'Refer to PHC',
    dueDate: 'Due 11 Dec',
    status: 'Pending',
    notes: ['Hb 7.8 g/dL recorded; urgent PHC follow-up needed.'],
  },
  {
    id: 'fu-3',
    studentId: '1043',
    studentName: 'Sneha Jadhav',
    riskLevel: 'Medium',
    action: 'Re-screen in 4 weeks',
    dueDate: 'Due 20 Dec',
    status: 'Pending',
    notes: [],
  },
  {
    id: 'fu-4',
    studentId: '1055',
    studentName: 'Pooja Shinde',
    riskLevel: 'Medium',
    action: 'Diet monitoring',
    dueDate: 'Due 28 Dec',
    status: 'Scheduled',
    notes: ['Weekly IFA tablet & iron-rich lunch counseling.'],
  },
];

const INITIAL_REPORTS: HealthReportItem[] = [
  {
    id: 'rep-1',
    title: 'Ananya Patil',
    subtitle: 'Screened 05 Dec 2026',
    studentId: '1042',
    riskLevel: 'High',
    createdAt: '05 Dec 2026',
    summaryText:
      'Student ID: 1042 | Class 8-B | Z.P. High School\nMenstrual: Last period 12 Nov 2026, 28d cycle, 5d duration, Heavy flow\nSymptoms: Fatigue, weakness, dizziness\nNutrition: Mixed diet, iron-rich food rarely\nHemoglobin: Not recorded\nRisk Category: High Risk\nGuidance: Visit nearest PHC or hospital for Hb testing. Preliminary screening only — not a medical diagnosis.',
  },
  {
    id: 'rep-2',
    title: 'Sneha Jadhav',
    subtitle: 'Screened 05 Dec 2026',
    studentId: '1043',
    riskLevel: 'Medium',
    createdAt: '05 Dec 2026',
    summaryText:
      'Student ID: 1043 | Class 8-B | Z.P. High School\nMenstrual: Last period 09 Nov 2026, 30d cycle, 5d duration, Normal flow\nSymptoms: Fatigue\nNutrition: Vegetarian, iron-rich food weekly\nHemoglobin: 10.6 g/dL\nRisk Category: Medium Risk\nGuidance: Daily iron-rich diet with Vitamin C pairing and re-screen in 4 weeks.',
  },
  {
    id: 'rep-3',
    title: 'Class 8-B summary',
    subtitle: 'Generated 04 Dec 2026',
    createdAt: '04 Dec 2026',
    summaryText:
      'Class 8-B Cohort Summary | Z.P. High School\nScreened: 40 students | Low: 25 | Medium: 10 | High: 5\nPending Follow-ups: 4 students flagged for PHC referral or diet monitoring.',
  },
  {
    id: 'rep-4',
    title: 'Riya Kulkarni',
    subtitle: 'Screened 02 Dec 2026',
    studentId: '1051',
    riskLevel: 'Low',
    createdAt: '02 Dec 2026',
    summaryText:
      'Student ID: 1051 | Class 9-A | Z.P. High School\nMenstrual: Last period 04 Nov 2026, 28d cycle, 4d duration, Normal flow\nHemoglobin: 12.4 g/dL\nRisk Category: Low Risk\nGuidance: Continue balanced nutrition and regular cycle tracking.',
  },
];

const INITIAL_PENDING_SYNC: SyncPendingItem[] = [
  { id: 'sy-1', label: 'New student: Isha Pawar', status: 'Waiting' },
  { id: 'sy-2', label: 'Health record: A. Patil', status: 'Waiting' },
  { id: 'sy-3', label: 'Follow-up note: S. Jadhav', status: 'Waiting' },
];

const INITIAL_USERS: ManagedUser[] = [
  {
    id: 'u-1',
    name: 'Priya Deshmukh',
    role: 'Teacher',
    assignment: '8-B, 9-A',
    status: 'Active',
  },
  {
    id: 'u-2',
    name: 'Dr. R. Kale',
    role: 'Healthcare Worker',
    assignment: 'PHC Karjat',
    status: 'Active',
  },
  {
    id: 'u-3',
    name: 'Sunita Bhosale',
    role: 'Teacher',
    assignment: 'Awaiting approval',
    status: 'Pending',
  },
  {
    id: 'u-4',
    name: 'Amit Gawali',
    role: 'Healthcare Worker',
    assignment: 'Awaiting',
    status: 'Pending',
  },
  {
    id: 'u-5',
    name: 'Meena Joshi',
    role: 'Teacher',
    assignment: 'Suspended',
    status: 'Blocked',
  },
];

const ASSIGNED_SCHOOLS: AssignedSchool[] = [
  { id: 'sch-1', name: 'Z.P. High School', studentCount: 126 },
  { id: 'sch-2', name: 'Shivaji Vidyalaya', studentCount: 210 },
  { id: 'sch-3', name: 'Govt. Girls School', studentCount: 148 },
];

const INITIAL_KNOW_MORE: KnowMoreMessage[] = [
  {
    id: 'km-1',
    question: 'What foods help with anemia?',
    answer:
      'Iron-rich foods like spinach, lentils, chickpeas, jaggery and dates help. Eat them with vitamin C such as lemon or amla for better absorption.',
    sourceNote: 'Answered from trusted sources',
  },
];

const FAQ_ANSWERS: Record<string, string> = {
  'Why do periods hurt?':
    'Mild to moderate cramps happen when the uterus tightens to shed its lining. Warm compresses, gentle stretching, hydration, and rest help. Severe pain affecting daily school attendance should be checked at a clinic.',
  'Menstrual hygiene':
    'Change clean pads or cloth every 4 to 6 hours, wash gently with clean water, and wash hands before and after changing to prevent infections.',
  Nutrition:
    'Combine iron sources (leafy greens, rajma, chana, jaggery, dates) with vitamin C (amla, lemon, guava) and avoid tea/coffee right after meals.',
  'Anemia signs':
    'Common early signs include persistent tiredness, dizziness, pale inner eyelids or palms, headaches, and shortness of breath on climbing stairs.',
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

  // Clinical red-flag floor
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

interface ClinicalState {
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
  students: INITIAL_STUDENTS,
  followUps: INITIAL_FOLLOWUPS,
  reports: INITIAL_REPORTS,
  pendingSyncItems: INITIAL_PENDING_SYNC,
  syncedCount: 119,
  lastSyncLabel: 'today, 2 hours ago',
  managedUsers: INITIAL_USERS,
  assignedSchools: ASSIGNED_SCHOOLS,
  knowMoreMessages: INITIAL_KNOW_MORE,
  wizardDraft: { ...DEFAULT_WIZARD_DRAFT },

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

    const newStudent: StudentRecord = {
      id: wizardDraft.studentId.trim() || String(1070 + students.length),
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
          id: `sy-${Date.now()}`,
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
    set((state) => ({
      students: state.students.map((s) =>
        s.id === studentId ? { ...s, riskLevel, contributingFactors } : s,
      ),
    }));
    return riskLevel;
  },

  addFollowUpForStudent: (studentId) => {
    const { students, followUps, pendingSyncItems } = get();
    const student = students.find((s) => s.id === studentId);
    if (!student) return;
    if (followUps.some((f) => f.studentId === studentId && f.status !== 'Completed')) {
      return;
    }
    const newItem: FollowUpItem = {
      id: `fu-${Date.now()}`,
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
          id: `sy-${Date.now()}`,
          label: `Follow-up: ${student.name}`,
          status: 'Waiting',
        },
        ...pendingSyncItems,
      ],
    });
  },

  markFollowUpDone: (followUpId) =>
    set((state) => ({
      followUps: state.followUps.map((f) =>
        f.id === followUpId ? { ...f, status: 'Completed' } : f,
      ),
    })),

  addFollowUpNote: (followUpId, note) => {
    if (!note.trim()) return;
    set((state) => ({
      followUps: state.followUps.map((f) =>
        f.id === followUpId
          ? { ...f, notes: [...f.notes, note.trim()] }
          : f,
      ),
      pendingSyncItems: [
        {
          id: `sy-${Date.now()}`,
          label: `Follow-up note updated`,
          status: 'Waiting',
        },
        ...state.pendingSyncItems,
      ],
    }));
  },

  generateReportForStudent: (studentId) => {
    const { students, reports } = get();
    const student = studentId
      ? students.find((s) => s.id === studentId)
      : undefined;

    const newReport: HealthReportItem = student
      ? {
          id: `rep-${Date.now()}`,
          title: student.name,
          subtitle: `Screened ${student.screenedOn}`,
          studentId: student.id,
          riskLevel: student.riskLevel,
          createdAt: '07 Dec 2026',
          summaryText: `Student ID: ${student.id} | Class ${student.classSection} | ${student.school}\nMenstrual: Last period ${student.lastPeriodDate}, ${student.cycleLengthDays}d cycle, ${student.periodDurationDays}d duration, ${student.flow} flow\nSymptoms: ${student.reportedSymptoms.join(', ') || 'None'}\nNutrition: ${student.dietaryHabit} diet, iron-rich food ${student.ironIntake}\nHemoglobin: ${student.hemoglobin !== null ? `${student.hemoglobin} g/dL` : 'Not recorded'}\nRisk Category: ${student.riskLevel} Risk\nDisclaimer: Preliminary screening indicator only — not a medical diagnosis.`,
        }
      : {
          id: `rep-${Date.now()}`,
          title: 'School Screening Summary',
          subtitle: 'Generated 07 Dec 2026',
          createdAt: '07 Dec 2026',
          summaryText: `Total local student profiles: ${students.length}\nHigh Risk: ${students.filter((s) => s.riskLevel === 'High').length}\nMedium Risk: ${students.filter((s) => s.riskLevel === 'Medium').length}\nLow Risk: ${students.filter((s) => s.riskLevel === 'Low').length}\nDisclaimer: Preliminary screening summary only.`,
        };

    set({ reports: [newReport, ...reports] });
    return newReport;
  },

  simulateSyncNow: () =>
    set((state) => {
      const waitingCount = state.pendingSyncItems.filter(
        (i) => i.status === 'Waiting',
      ).length;
      return {
        pendingSyncItems: [],
        syncedCount: state.syncedCount + waitingCount,
        lastSyncLabel: 'just now',
      };
    }),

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
          id: `km-${Date.now()}`,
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

  approveUser: (userId) =>
    set((state) => ({
      managedUsers: state.managedUsers.map((u) =>
        u.id === userId
          ? {
              ...u,
              status: 'Active',
              assignment:
                u.role === 'Teacher' ? 'Z.P. High School (8-B)' : 'PHC Karjat',
            }
          : u,
      ),
    })),

  toggleBlockUser: (userId) =>
    set((state) => ({
      managedUsers: state.managedUsers.map((u) =>
        u.id === userId
          ? {
              ...u,
              status: u.status === 'Blocked' ? 'Active' : 'Blocked',
              assignment:
                u.status === 'Blocked' ? 'Re-activated' : 'Suspended',
            }
          : u,
      ),
    })),

  assignUserScope: (userId, assignment) =>
    set((state) => ({
      managedUsers: state.managedUsers.map((u) =>
        u.id === userId ? { ...u, assignment, status: 'Active' } : u,
      ),
    })),
}));
