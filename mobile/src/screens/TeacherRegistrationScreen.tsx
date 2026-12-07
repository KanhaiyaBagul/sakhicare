import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';
import { colors, radii, spacing } from '../theme/tokens';
import { BerryHeaderLayout } from '../components/BerryHeaderLayout';
import { FormInput } from '../components/FormInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { useAppStore } from '../store/useAppStore';

type Props = NativeStackScreenProps<RootStackParamList, 'TeacherRegistration'>;

export const TeacherRegistrationScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const loginDemoUser = useAppStore((s) => s.loginDemoUser);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [school, setSchool] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fillDemo = () => {
    setFullName('Priya Deshmukh');
    setEmail('priya@school.in');
    setMobile('+91 9823012310');
    setTeacherId('T-2041');
    setSchool('Z.P. High School');
    setPassword('demo1234');
    setError(null);
  };

  const handleSubmit = () => {
    const required = [fullName, email, mobile, teacherId, school, password];
    if (required.some((v) => !v.trim())) {
      setError(t('registration.validationRequired'));
      return;
    }
    setError(null);
    const identifier = email.trim() || mobile.trim();
    loginDemoUser(identifier, 'teacher');
    navigation.navigate('RoleHomeStub', {
      role: 'teacher',
      identifier,
      fromRegistration: true,
    });
  };

  return (
    <BerryHeaderLayout
      title={t('registration.teacher.title')}
      subtitle={t('registration.teacher.subtitle')}
      onBack={() => navigation.goBack()}
      footer={
        <PrimaryButton
          testID="teacher-reg-submit-btn"
          label={t('registration.teacher.submit')}
          onPress={handleSubmit}
        />
      }
    >
      <View style={styles.topActionRow}>
        <Pressable
          testID="teacher-reg-demo-btn"
          onPress={fillDemo}
          style={styles.demoLinkPill}
        >
          <Text style={styles.demoLinkText}>{t('registration.fillDemo')}</Text>
        </Pressable>
      </View>

      <FormInput
        testID="teacher-full-name"
        label={t('registration.teacher.fullNameLabel')}
        value={fullName}
        onChangeText={setFullName}
        placeholder={t('registration.teacher.fullNamePlaceholder')}
        autoCapitalize="words"
      />
      <FormInput
        testID="teacher-email"
        label={t('registration.teacher.emailLabel')}
        value={email}
        onChangeText={setEmail}
        placeholder={t('registration.teacher.emailPlaceholder')}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <FormInput
        testID="teacher-mobile"
        label={t('registration.teacher.mobileLabel')}
        value={mobile}
        onChangeText={setMobile}
        placeholder={t('registration.teacher.mobilePlaceholder')}
        keyboardType="phone-pad"
        autoCapitalize="none"
      />
      <FormInput
        testID="teacher-id"
        label={t('registration.teacher.teacherIdLabel')}
        value={teacherId}
        onChangeText={setTeacherId}
        placeholder={t('registration.teacher.teacherIdPlaceholder')}
        autoCapitalize="characters"
      />
      <FormInput
        testID="teacher-school"
        label={t('registration.teacher.schoolLabel')}
        value={school}
        onChangeText={setSchool}
        placeholder={t('registration.teacher.schoolPlaceholder')}
        autoCapitalize="words"
      />
      <FormInput
        testID="teacher-password"
        label={t('registration.teacher.passwordLabel')}
        value={password}
        onChangeText={setPassword}
        placeholder={t('registration.teacher.passwordPlaceholder')}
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
