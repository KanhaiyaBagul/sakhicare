import type { RiskLevel } from '../types/navigation';

export type MenstrualFlow = 'Light' | 'Normal' | 'Heavy';
export type DietaryHabit = 'Vegetarian' | 'Mixed' | 'Vegan';
export type IronIntake = 'Rarely' | 'Weekly' | 'Daily';
export type FollowUpStatus = 'Pending' | 'Scheduled' | 'Completed';
export type AccountStatus = 'Active' | 'Pending' | 'Blocked';

export interface StudentRecord {
  id: string; // UUIDv4 primary key in SQLite
  externalId: string; // Human-readable student ID e.g. "1042"
  name: string;
  age: number;
  classSection: string;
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
  hemoglobin: number | null;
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

export const INITIAL_STUDENTS: StudentRecord[] = [
  {
    id: '11111111-1111-4111-8111-111111111042',
    externalId: '1042',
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
    id: '11111111-1111-4111-8111-111111111043',
    externalId: '1043',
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
    id: '11111111-1111-4111-8111-111111111051',
    externalId: '1051',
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
    id: '11111111-1111-4111-8111-111111111055',
    externalId: '1055',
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
    id: '11111111-1111-4111-8111-111111111060',
    externalId: '1060',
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
    id: '11111111-1111-4111-8111-111111111062',
    externalId: '1062',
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
    id: '11111111-1111-4111-8111-111111112011',
    externalId: '2011',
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
    contributingFactors: [
      'Heavy menstrual flow',
      'Fatigue & dizziness',
      'Hb 8.6 g/dL',
    ],
    screenedOn: '04 Dec 2026',
  },
  {
    id: '11111111-1111-4111-8111-111111113018',
    externalId: '3018',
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
    contributingFactors: [
      'Heavy menstrual flow',
      'Pale skin & weakness',
      'Hemoglobin not recorded',
    ],
    screenedOn: '03 Dec 2026',
  },
  {
    id: '11111111-1111-4111-8111-111111112024',
    externalId: '2024',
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
    contributingFactors: [
      'Heavy menstrual flow',
      'Fatigue & breathlessness',
      'Hb 8.9 g/dL',
    ],
    screenedOn: '03 Dec 2026',
  },
];

export const INITIAL_FOLLOWUPS: FollowUpItem[] = [
  {
    id: '22222222-2222-4222-8222-222222222001',
    studentId: '11111111-1111-4111-8111-111111111042',
    studentName: 'Ananya Patil',
    riskLevel: 'High',
    action: 'Refer to PHC',
    dueDate: 'Due 10 Dec',
    status: 'Pending',
    notes: ['Guardian informed to visit PHC Karjat for Hb test.'],
  },
  {
    id: '22222222-2222-4222-8222-222222222002',
    studentId: '11111111-1111-4111-8111-111111111062',
    studentName: 'Isha Pawar',
    riskLevel: 'High',
    action: 'Refer to PHC',
    dueDate: 'Due 11 Dec',
    status: 'Pending',
    notes: ['Hb 7.8 g/dL recorded; urgent PHC follow-up needed.'],
  },
  {
    id: '22222222-2222-4222-8222-222222222003',
    studentId: '11111111-1111-4111-8111-111111111043',
    studentName: 'Sneha Jadhav',
    riskLevel: 'Medium',
    action: 'Re-screen in 4 weeks',
    dueDate: 'Due 20 Dec',
    status: 'Pending',
    notes: [],
  },
  {
    id: '22222222-2222-4222-8222-222222222004',
    studentId: '11111111-1111-4111-8111-111111111055',
    studentName: 'Pooja Shinde',
    riskLevel: 'Medium',
    action: 'Diet monitoring',
    dueDate: 'Due 28 Dec',
    status: 'Scheduled',
    notes: ['Weekly IFA tablet & iron-rich lunch counseling.'],
  },
];

export const INITIAL_REPORTS: HealthReportItem[] = [
  {
    id: '33333333-3333-4333-8333-333333333001',
    title: 'Ananya Patil',
    subtitle: 'Screened 05 Dec 2026',
    studentId: '11111111-1111-4111-8111-111111111042',
    riskLevel: 'High',
    createdAt: '05 Dec 2026',
    summaryText:
      'Student ID: 1042 | Class 8-B | Z.P. High School\nMenstrual: Last period 12 Nov 2026, 28d cycle, 5d duration, Heavy flow\nSymptoms: Fatigue, weakness, dizziness\nNutrition: Mixed diet, iron-rich food rarely\nHemoglobin: Not recorded\nRisk Category: High Risk\nGuidance: Visit nearest PHC or hospital for Hb testing. Preliminary screening only — not a medical diagnosis.',
  },
  {
    id: '33333333-3333-4333-8333-333333333002',
    title: 'Sneha Jadhav',
    subtitle: 'Screened 05 Dec 2026',
    studentId: '11111111-1111-4111-8111-111111111043',
    riskLevel: 'Medium',
    createdAt: '05 Dec 2026',
    summaryText:
      'Student ID: 1043 | Class 8-B | Z.P. High School\nMenstrual: Last period 09 Nov 2026, 30d cycle, 5d duration, Normal flow\nSymptoms: Fatigue\nNutrition: Vegetarian, iron-rich food weekly\nHemoglobin: 10.6 g/dL\nRisk Category: Medium Risk\nGuidance: Daily iron-rich diet with Vitamin C pairing and re-screen in 4 weeks.',
  },
  {
    id: '33333333-3333-4333-8333-333333333003',
    title: 'Class 8-B summary',
    subtitle: 'Generated 04 Dec 2026',
    createdAt: '04 Dec 2026',
    summaryText:
      'Class 8-B Cohort Summary | Z.P. High School\nScreened: 40 students | Low: 25 | Medium: 10 | High: 5\nPending Follow-ups: 4 students flagged for PHC referral or diet monitoring.',
  },
  {
    id: '33333333-3333-4333-8333-333333333004',
    title: 'Riya Kulkarni',
    subtitle: 'Screened 02 Dec 2026',
    studentId: '11111111-1111-4111-8111-111111111051',
    riskLevel: 'Low',
    createdAt: '02 Dec 2026',
    summaryText:
      'Student ID: 1051 | Class 9-A | Z.P. High School\nMenstrual: Last period 04 Nov 2026, 28d cycle, 4d duration, Normal flow\nHemoglobin: 12.4 g/dL\nRisk Category: Low Risk\nGuidance: Continue balanced nutrition and regular cycle tracking.',
  },
];

export const INITIAL_USERS: ManagedUser[] = [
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

export const ASSIGNED_SCHOOLS: AssignedSchool[] = [
  { id: 'sch-1', name: 'Z.P. High School', studentCount: 126 },
  { id: 'sch-2', name: 'Shivaji Vidyalaya', studentCount: 210 },
  { id: 'sch-3', name: 'Govt. Girls School', studentCount: 148 },
];

export const INITIAL_KNOW_MORE: KnowMoreMessage[] = [
  {
    id: 'km-1',
    question: 'What foods help with anemia?',
    answer:
      'Iron-rich foods like spinach, lentils, chickpeas, jaggery and dates help. Eat them with vitamin C such as lemon or amla for better absorption.',
    sourceNote: 'Answered from trusted sources',
  },
];

export const FAQ_ANSWERS: Record<string, string> = {
  'Why do periods hurt?':
    'Mild to moderate cramps happen when the uterus tightens to shed its lining. Warm compresses, gentle stretching, hydration, and rest help. Severe pain affecting daily school attendance should be checked at a clinic.',
  'Menstrual hygiene':
    'Change clean pads or cloth every 4 to 6 hours, wash gently with clean water, and wash hands before and after changing to prevent infections.',
  Nutrition:
    'Combine iron sources (leafy greens, rajma, chana, jaggery, dates) with vitamin C (amla, lemon, guava) and avoid tea/coffee right after meals.',
  'Anemia signs':
    'Common early signs include persistent tiredness, dizziness, pale inner eyelids or palms, headaches, and shortness of breath on climbing stairs.',
};
