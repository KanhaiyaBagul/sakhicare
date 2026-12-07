import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, UserRole } from '../../types/navigation';
import { colors, radii, spacing } from '../../theme/tokens';
import { OfflineTopBar } from '../../components/OfflineTopBar';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useAppStore } from '../../store/useAppStore';

type Props = NativeStackScreenProps<RootStackParamList, 'RoleHomeStub'>;

const ALL_ROLES: UserRole[] = [
  'teacher',
  'healthcare_worker',
  'student',
  'admin',
];

const SCREEN_REF_MAP: Record<UserRole, string> = {
  teacher: '9. Teacher Dashboard',
  healthcare_worker: '26. Healthcare Dashboard',
  student: '24. Student Dashboard',
  admin: '29. Admin Dashboard',
};

export const RoleHomeStubScreen: React.FC<Props> = ({ navigation, route }) => {
  const { t } = useTranslation();
  const logoutDemoUser = useAppStore((s) => s.logoutDemoUser);
  const { role, identifier, fromRegistration } = route.params;
  const roleLabel = t(`login.roles.${role}`);

  const handleLogout = () => {
    logoutDemoUser();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Welcome' }],
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <OfflineTopBar onBack={() => navigation.goBack()} />

        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {fromRegistration
                ? t('stubs.registrationCompleteBanner')
                : t('stubs.noBackendBadge')}
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.iconCircle}>
              <LayoutDashboard size={30} color={colors.primaryDark} />
            </View>
            <Text style={styles.title}>
              {t('stubs.dashboardTitle', { role: roleLabel })}
            </Text>
            <Text style={styles.signedIn}>
              {t('stubs.signedInAs', {
                identifier: identifier || `${role}@school.in`,
              })}
            </Text>
            <Text style={styles.subtitle}>{t('stubs.dashboardSubtitle')}</Text>
            <View style={styles.hintBox}>
              <Text style={styles.hintText}>
                {t('stubs.nextScreenHint', { screen: SCREEN_REF_MAP[role] })}
              </Text>
            </View>
          </View>

          <View style={styles.switchSection}>
            <Text style={styles.switchLabel}>{t('stubs.switchRoleLabel')}</Text>
            <View style={styles.roleChips}>
              {ALL_ROLES.map((r) => {
                const active = r === role;
                return (
                  <Pressable
                    key={r}
                    testID={`switch-role-${r}`}
                    onPress={() =>
                      navigation.replace('RoleHomeStub', {
                        role: r,
                        identifier: `${r}@school.in`,
                      })
                    }
                    style={[
                      styles.roleChip,
                      active && styles.roleChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.roleChipText,
                        active && styles.roleChipTextActive,
                      ]}
                    >
                      {t(`login.roles.${r}`)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </ScrollView>

        <PrimaryButton
          testID="stub-logout-btn"
          label={t('stubs.logout')}
          variant="outlined"
          onPress={handleLogout}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    justifyContent: 'space-between',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.md,
  },
  badge: {
    alignSelf: 'center',
    backgroundColor: colors.successBg,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.success,
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceBadge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  signedIn: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  hintBox: {
    backgroundColor: colors.surfaceTinted,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  hintText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryDark,
    textAlign: 'center',
  },
  switchSection: {
    gap: spacing.sm,
    alignItems: 'center',
  },
  switchLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  roleChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  roleChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 4,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  roleChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  roleChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  roleChipTextActive: {
    color: colors.textOnPrimary,
  },
});
