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

type Props = NativeStackScreenProps<
  RootStackParamList,
  'HealthcareRegistration'
>;

export const HealthcareRegistrationScreen: React.FC<Props> = ({
  navigation,
}) => {
  const { t } = useTranslation();
  const setAuthenticatedUser = useAppStore((s) => s.setAuthenticatedUser);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [workerId, setWorkerId] = useState('');
  const [organization, setOrganization] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fillDemo = () => {
    setFullName('Dr. R. Kale');
    setEmail('rkale@phc.gov.in');
    setMobile('+91 9823012322');
    setWorkerId('HW-1084');
    setOrganization('PHC Karjat');
    setPassword('demo1234');
    setConfirmPassword('demo1234');
    setError(null);
  };

  const handleSubmit = async () => {
    const required = [
      fullName,
      email,
      mobile,
      workerId,
      organization,
      password,
      confirmPassword,
    ];
    if (required.some((v) => !v.trim())) {
      setError(t('registration.validationRequired'));
      return;
    }
    if (password !== confirmPassword) {
      setError(t('registration.validationPasswordMismatch'));
      return;
    }
    setError(null);
    setSubmitting(true);
    const res = await authService.registerStaffUser({
      role: 'healthcare_worker',
      fullName,
      email,
      mobile,
      staffId: workerId,
      schoolOrOrg: organization,
      password,
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setAuthenticatedUser({
      uid: res.profile.uid,
      identifier: res.profile.email,
      role: 'healthcare_worker',
      status: res.profile.status,
      schoolId: res.profile.schoolId,
    });

    navigation.reset({
      index: 0,
      routes: [
        {
          name: 'PendingApproval',
          params: {
            uid: res.profile.uid,
            email: res.profile.email,
            role: 'healthcare_worker',
            offlineCreated: res.source === 'offline_cache',
          },
        },
      ],
    });
  };

  return (
    <BerryHeaderLayout
      title={t('registration.healthcare.title')}
      subtitle={t('registration.healthcare.subtitle')}
      onBack={() => navigation.goBack()}
      footer={
        <PrimaryButton
          testID="healthcare-reg-submit-btn"
          label={submitting ? t('common.loading') : t('registration.healthcare.submit')}
          disabled={submitting}
          onPress={() => void handleSubmit()}
        />
      }
    >
      <View style={styles.topActionRow}>
        <Pressable
          testID="healthcare-reg-demo-btn"
          onPress={fillDemo}
          style={styles.demoLinkPill}
        >
          <Text style={styles.demoLinkText}>{t('registration.fillDemo')}</Text>
        </Pressable>
      </View>

      <FormInput
        testID="healthcare-full-name"
        label={t('registration.healthcare.fullNameLabel')}
        value={fullName}
        onChangeText={setFullName}
        placeholder={t('registration.healthcare.fullNamePlaceholder')}
        autoCapitalize="words"
      />
      <FormInput
        testID="healthcare-email"
        label={t('registration.healthcare.emailLabel')}
        value={email}
        onChangeText={setEmail}
        placeholder={t('registration.healthcare.emailPlaceholder')}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <FormInput
        testID="healthcare-mobile"
        label={t('registration.healthcare.mobileLabel')}
        value={mobile}
        onChangeText={setMobile}
        placeholder={t('registration.healthcare.mobilePlaceholder')}
        keyboardType="phone-pad"
        autoCapitalize="none"
      />
      <FormInput
        testID="healthcare-worker-id"
        label={t('registration.healthcare.workerIdLabel')}
        value={workerId}
        onChangeText={setWorkerId}
        placeholder={t('registration.healthcare.workerIdPlaceholder')}
        autoCapitalize="characters"
      />
      <FormInput
        testID="healthcare-organization"
        label={t('registration.healthcare.organizationLabel')}
        value={organization}
        onChangeText={setOrganization}
        placeholder={t('registration.healthcare.organizationPlaceholder')}
        autoCapitalize="words"
      />
      <FormInput
        testID="healthcare-password"
        label={t('registration.healthcare.passwordLabel')}
        value={password}
        onChangeText={setPassword}
        placeholder={t('registration.healthcare.passwordPlaceholder')}
        secureTextEntry
        autoCapitalize="none"
      />
      <FormInput
        testID="healthcare-confirm-password"
        label={t('registration.healthcare.confirmPasswordLabel')}
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        placeholder={t('registration.healthcare.confirmPasswordPlaceholder')}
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
