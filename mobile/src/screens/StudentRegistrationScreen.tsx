import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';
import { colors, radii, spacing } from '../theme/tokens';
import { BerryHeaderLayout } from '../components/BerryHeaderLayout';
import { FormInput } from '../components/FormInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { authService } from '../services/authService';
import { useAppStore } from '../store/useAppStore';
import { usePreInfoStore } from '../store/usePreInfoStore';

type Props = NativeStackScreenProps<RootStackParamList, 'StudentRegistration'>;

export const StudentRegistrationScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const isOffline = useAppStore((s) => s.isOffline);
  const setAuthenticatedUser = useAppStore((s) => s.setAuthenticatedUser);
  const setStudentDraft = usePreInfoStore((s) => s.setStudentDraft);

  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [classSection, setClassSection] = useState('');
  const [school, setSchool] = useState('');
  const [guardianContact, setGuardianContact] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fillDemo = () => {
    setFullName('Ananya Patil');
    setStudentId('1042');
    setClassSection('8-B');
    setSchool('Z.P. High School');
    setGuardianContact('+91 9823012345');
    setPassword('demo1234');
    setError(null);
  };

  const handleSubmit = async () => {
    const required = [
      fullName,
      studentId,
      classSection,
      school,
      guardianContact,
      password,
    ];
    if (required.some((v) => !v.trim())) {
      setError(t('registration.validationRequired'));
      return;
    }
    setError(null);
    setStudentDraft({
      fullName: fullName.trim(),
      studentId: studentId.trim(),
      classSection: classSection.trim(),
      school: school.trim(),
      guardianContact: guardianContact.trim(),
    });

    if (!isOffline) {
      setSubmitting(true);
      const res = await authService.registerStudentUser({
        fullName,
        studentId,
        classSection,
        school,
        guardianContact,
        password,
      });
      setSubmitting(false);
      if (res.ok) {
        setAuthenticatedUser({
          uid: res.profile.uid,
          identifier: res.profile.fullName,
          role: 'student',
          status: res.profile.status,
          schoolId: res.profile.schoolId,
        });
      }
    }

    // Student-only Pre-Info onboarding questions (P1–P4)
    navigation.navigate('StudentPreInfoDuration');
  };

  return (
    <BerryHeaderLayout
      title={t('registration.student.title')}
      subtitle={t('registration.student.subtitle')}
      onBack={() => navigation.goBack()}
      footer={
        <PrimaryButton
          testID="student-reg-submit-btn"
          label={submitting ? t('common.loading') : t('registration.student.submit')}
          disabled={submitting}
          onPress={() => void handleSubmit()}
        />
      }
    >
      <View style={styles.topActionRow}>
        <Pressable
          testID="student-reg-demo-btn"
          onPress={fillDemo}
          style={styles.demoLinkPill}
        >
          <Text style={styles.demoLinkText}>{t('registration.fillDemo')}</Text>
        </Pressable>
      </View>

      <FormInput
        testID="student-full-name"
        label={t('registration.student.fullNameLabel')}
        value={fullName}
        onChangeText={setFullName}
        placeholder={t('registration.student.fullNamePlaceholder')}
        autoCapitalize="words"
      />
      <FormInput
        testID="student-id"
        label={t('registration.student.studentIdLabel')}
        value={studentId}
        onChangeText={setStudentId}
        placeholder={t('registration.student.studentIdPlaceholder')}
        autoCapitalize="characters"
      />
      <FormInput
        testID="student-class-section"
        label={t('registration.student.classSectionLabel')}
        value={classSection}
        onChangeText={setClassSection}
        placeholder={t('registration.student.classSectionPlaceholder')}
        autoCapitalize="characters"
      />
      <FormInput
        testID="student-school"
        label={t('registration.student.schoolLabel')}
        value={school}
        onChangeText={setSchool}
        placeholder={t('registration.student.schoolPlaceholder')}
        autoCapitalize="words"
      />
      <FormInput
        testID="student-guardian-contact"
        label={t('registration.student.guardianLabel')}
        value={guardianContact}
        onChangeText={setGuardianContact}
        placeholder={t('registration.student.guardianPlaceholder')}
        keyboardType="phone-pad"
        autoCapitalize="none"
      />
      <FormInput
        testID="student-password"
        label={t('registration.student.passwordLabel')}
        value={password}
        onChangeText={setPassword}
        placeholder={t('registration.student.passwordPlaceholder')}
        secureTextEntry
        autoCapitalize="none"
      />

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
    </BerryHeaderLayout>
  );
};

const styles = StyleSheet.create({
  topActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  demoLinkPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceBadge,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  demoLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  errorBox: {
    backgroundColor: colors.dangerBg,
    borderRadius: radii.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#F3C2BF',
  },
  errorText: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.danger,
    fontWeight: '600',
  },
});
