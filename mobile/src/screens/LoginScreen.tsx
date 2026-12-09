import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, Info, WifiOff } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, UserRole } from '../types/navigation';
import { colors, radii, spacing, touchTargets } from '../theme/tokens';
import { OfflineTopBar } from '../components/OfflineTopBar';
import { PrimaryButton } from '../components/PrimaryButton';
import { authService } from '../services/authService';
import { syncService } from '../services/syncService';
import { useAppStore } from '../store/useAppStore';
import { useClinicalStore } from '../store/useClinicalStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

const DEMO_ROLES: UserRole[] = [
  'teacher',
  'healthcare_worker',
  'student',
  'admin',
];

function inferRoleFromIdentifier(identifier: string): UserRole {
  const lower = identifier.toLowerCase();
  if (lower.includes('health') || lower.includes('phc') || lower.includes('asha')) {
    return 'healthcare_worker';
  }
  if (lower.includes('student')) return 'student';
  if (lower.includes('admin')) return 'admin';
  return 'teacher';
}

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const isOffline = useAppStore((s) => s.isOffline);
  const setAuthenticatedUser = useAppStore((s) => s.setAuthenticatedUser);
  const loginDemoUser = useAppStore((s) => s.loginDemoUser);
  const hydrateFromDb = useClinicalStore((s) => s.hydrateFromDb);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotNotice, setShowForgotNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const routeMap: Record<
    UserRole,
    'TeacherTabs' | 'HealthcareTabs' | 'StudentTabs' | 'AdminTabs'
  > = {
    teacher: 'TeacherTabs',
    healthcare_worker: 'HealthcareTabs',
    student: 'StudentTabs',
    admin: 'AdminTabs',
  };

  const redirectToRoleHome = (role: UserRole, idOverride?: string) => {
    const resolvedId = (idOverride ?? identifier).trim() || `${role}@school.in`;
    loginDemoUser(resolvedId, role);
    navigation.reset({
      index: 0,
      routes: [{ name: routeMap[role] }],
    });
  };

  const handleLogin = async () => {
    if (!identifier.trim() || !password.trim()) {
      setErrorMessage(t('login.validationEmpty'));
      return;
    }
    setErrorMessage(null);
    setSubmitting(true);

    const res = await authService.loginUser({
      identifier,
      password,
      isOffline,
    });
    setSubmitting(false);

    if (!res.ok) {
      setErrorMessage(res.error);
      return;
    }

    const { profile } = res;
    setAuthenticatedUser({
      uid: profile.uid,
      identifier: profile.email,
      role: profile.role,
      status: profile.status,
      schoolId: profile.schoolId,
    });

    if (
      profile.status === 'pending' &&
      (profile.role === 'teacher' || profile.role === 'healthcare_worker')
    ) {
      navigation.reset({
        index: 0,
        routes: [
          {
            name: 'PendingApproval',
            params: {
              uid: profile.uid,
              email: profile.email,
              role: profile.role,
            },
          },
        ],
      });
      return;
    }

    void hydrateFromDb().then(() => {
      if (!isOffline) {
        void syncService.syncOutboxWithFirestore();
      }
    });

    navigation.reset({
      index: 0,
      routes: [{ name: routeMap[profile.role] }],
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <OfflineTopBar onBack={() => navigation.goBack()} />

          <View style={styles.header}>
            <Text style={styles.title}>{t('login.title')}</Text>
            <Text style={styles.subtitle}>{t('login.subtitle')}</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>{t('login.emailLabel')}</Text>
              <TextInput
                testID="login-identifier-input"
                style={styles.input}
                value={identifier}
                onChangeText={(text) => {
                  setIdentifier(text);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder={t('login.emailPlaceholder')}
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                keyboardType="email-address"
                returnKeyType="next"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>{t('login.passwordLabel')}</Text>
              <View style={styles.passwordWrapper}>
                <TextInput
                  testID="login-password-input"
                  style={styles.passwordInput}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder={t('login.passwordPlaceholder')}
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                />
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setShowPassword((prev) => !prev)}
                  style={styles.eyeButton}
                >
                  {showPassword ? (
                    <EyeOff size={20} color={colors.textSecondary} />
                  ) : (
                    <Eye size={20} color={colors.textSecondary} />
                  )}
                </Pressable>
              </View>
            </View>

            <Pressable
              testID="login-forgot-btn"
              onPress={() => setShowForgotNotice((prev) => !prev)}
              style={styles.forgotLink}
            >
              <Text style={styles.forgotText}>{t('login.forgotPassword')}</Text>
            </Pressable>

            {showForgotNotice ? (
              <View style={styles.noticeBox}>
                <Info size={16} color={colors.primaryDark} />
                <Text style={styles.noticeText}>
                  {t('login.forgotPasswordNotice')}
                </Text>
              </View>
            ) : null}

            {errorMessage ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            <PrimaryButton
              testID="login-submit-btn"
              label={submitting ? t('common.loading') : t('login.loginButton')}
              disabled={submitting}
              onPress={() => void handleLogin()}
            />

            <View style={styles.registerRow}>
              <Text style={styles.registerPrompt}>{t('login.newUserPrompt')} </Text>
              <Pressable
                testID="login-register-link"
                onPress={() => navigation.navigate('RoleSelection')}
              >
                <Text style={styles.registerLink}>{t('login.registerLink')}</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.bottomSection}>
            <View style={styles.offlineBanner}>
              <WifiOff size={16} color={colors.primaryDark} />
              <Text style={styles.offlineBannerText}>{t('login.offlineNote')}</Text>
            </View>

            <View style={styles.demoBox}>
              <Text style={styles.demoLabel}>{t('login.quickRedirectLabel')}</Text>
              <View style={styles.demoChips}>
                {DEMO_ROLES.map((role) => (
                  <Pressable
                    key={role}
                    testID={`demo-login-${role}`}
                    onPress={() => redirectToRoleHome(role)}
                    style={({ pressed }) => [
                      styles.demoChip,
                      pressed && { opacity: 0.78 },
                    ]}
                  >
                    <Text style={styles.demoChipText}>
                      {t(`login.roles.${role}`)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    gap: spacing.xl,
  },
  header: {
    gap: spacing.xs,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  form: {
    gap: spacing.md + 2,
  },
  fieldGroup: {
    gap: spacing.xs + 2,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textHeading,
  },
  input: {
    minHeight: touchTargets.minHeight,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    fontSize: 15,
    color: colors.textPrimary,
  },
  passwordWrapper: {
    minHeight: touchTargets.minHeight,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radii.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    minHeight: touchTargets.minHeight,
    paddingHorizontal: spacing.lg,
    fontSize: 15,
    color: colors.textPrimary,
  },
  eyeButton: {
    width: touchTargets.minIconSize,
    height: touchTargets.minIconSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  forgotLink: {
    alignSelf: 'flex-end',
    paddingVertical: spacing.xs,
  },
  forgotText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.surfaceTinted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textPrimary,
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
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  registerPrompt: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  registerLink: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  bottomSection: {
    marginTop: 'auto',
    gap: spacing.md,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    backgroundColor: colors.surfaceTinted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md + 2,
  },
  offlineBannerText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  demoBox: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  demoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  demoChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  demoChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceBadge,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  demoChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
  },
});
