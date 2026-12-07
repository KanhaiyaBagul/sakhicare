export type SupportedLanguage = 'en' | 'hi' | 'mr';
export type UserRole = 'teacher' | 'healthcare_worker' | 'student' | 'admin';
export type RegisterableRole = 'teacher' | 'healthcare_worker' | 'student';

export type RootStackParamList = {
  Splash: undefined;
  LanguageSelection: undefined;
  Welcome: undefined;
  Login: undefined;
  RoleSelection: undefined;
  TeacherRegistration: undefined;
  HealthcareRegistration: undefined;
  StudentRegistration: undefined;
  StudentPreInfoDuration: undefined;
  StudentPreInfoCycleLength: undefined;
  StudentPreInfoLastPeriod: undefined;
  StudentPreInfoComplete: undefined;
  RoleHomeStub: {
    role: UserRole;
    identifier?: string;
    fromRegistration?: boolean;
  };
};
