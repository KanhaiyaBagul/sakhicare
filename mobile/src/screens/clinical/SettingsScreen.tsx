import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronRight } from 'lucide-react-native';
import type { RootStackParamList, UserRole } from '../../types/navigation';
import { colors, radii, spacing } from '../../theme/tokens';
import { BerryHeaderLayout } from '../../components/BerryHeaderLayout';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useAppStore } from '../../store/useAppStore';

const ROLE_SWITCH_OPTIONS: Array<{
  role: UserRole;
  label: string;
  route: 'TeacherTabs' | 'HealthcareTabs' | 'StudentTabs' | 'AdminTabs';
}> = [
  { role: 'teacher', label: 'Teacher', route: 'TeacherTabs' },
  { role: 'healthcare_worker', label: 'Health Worker', route: 'HealthcareTabs' },
  { role: 'student', label: 'Student', route: 'StudentTabs' },
  { role: 'admin', label: 'Admin', route: 'AdminTabs' },
];

export const SettingsScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const language = useAppStore((s) => s.language);
  const activeUser = useAppStore((s) => s.activeUser);
  const loginDemoUser = useAppStore((s) => s.loginDemoUser);
  const logoutDemoUser = useAppStore((s) => s.logoutDemoUser);
  const [infoToast, setInfoToast] = useState<string | null>(null);

  const langDisplay =
    language === 'hi' ? 'हिन्दी' : language === 'mr' ? 'मराठी' : 'English';

  const handleLogout = () => {
    logoutDemoUser();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Welcome' }],
    });
  };

  return (
    <BerryHeaderLayout
      title="Settings"
      subtitle={activeUser?.identifier ?? 'Priya Deshmukh'}
      onBack={() => navigation.goBack()}
      footer={
        <PrimaryButton
          testID="settings-logout-btn"
          label="Logout"
          variant="outlined"
          onPress={handleLogout}
        />
      }
    >
      <View style={styles.groupCard}>
        <Pressable
          style={styles.row}
          onPress={() => navigation.navigate('LanguageSelection')}
        >
          <Text style={styles.rowLabel}>Language</Text>
          <View style={styles.rowRight}>
            <Text style={styles.rowValue}>{langDisplay}</Text>
            <ChevronRight size={18} color={colors.textSecondary} />
          </View>
        </Pressable>

        <Pressable
          style={styles.row}
          onPress={() =>
            setInfoToast(
              `Profile: ${activeUser?.identifier ?? 'Priya Deshmukh'}`,
            )
          }
        >
          <Text style={styles.rowLabel}>Profile</Text>
          <View style={styles.rowRight}>
            <Text style={styles.rowValue}>
              {activeUser?.identifier ?? 'Priya Deshmukh'}
            </Text>
            <ChevronRight size={18} color={colors.textSecondary} />
          </View>
        </Pressable>

        <Pressable
          style={styles.row}
          onPress={() => setInfoToast('Assigned classes: 8-B, 9-A')}
        >
          <Text style={styles.rowLabel}>Assigned classes</Text>
          <View style={styles.rowRight}>
            <Text style={styles.rowValue}>8-B, 9-A</Text>
            <ChevronRight size={18} color={colors.textSecondary} />
          </View>
        </Pressable>

        <Pressable
          style={styles.row}
          onPress={() => navigation.navigate('SynchronizationStatus')}
        >
          <Text style={styles.rowLabel}>Synchronization</Text>
          <View style={styles.rowRight}>
            <Text style={styles.rowValue}>Auto when online</Text>
            <ChevronRight size={18} color={colors.textSecondary} />
          </View>
        </Pressable>

        <Pressable
          style={styles.row}
          onPress={() =>
            setInfoToast('Offline PIN & password management active locally.')
          }
        >
          <Text style={styles.rowLabel}>Security</Text>
          <View style={styles.rowRight}>
            <Text style={styles.rowValue}>Change password</Text>
            <ChevronRight size={18} color={colors.textSecondary} />
          </View>
        </Pressable>

        <Pressable
          style={[styles.row, styles.rowLast]}
          onPress={() => setInfoToast('SakhiCare Version 1.0 • Offline Preview')}
        >
          <Text style={styles.rowLabel}>About SakhiCare</Text>
          <View style={styles.rowRight}>
            <Text style={styles.rowValue}>Version 1.0</Text>
            <ChevronRight size={18} color={colors.textSecondary} />
          </View>
        </Pressable>
      </View>

      {infoToast ? (
        <View style={styles.toastBox}>
          <Text style={styles.toastText}>{infoToast}</Text>
        </View>
      ) : null}

      <View style={styles.switchCard}>
        <Text style={styles.switchTitle}>Switch Role (Demo Redirection)</Text>
        <View style={styles.chipsRow}>
          {ROLE_SWITCH_OPTIONS.map((item) => {
            const active = activeUser?.role === item.role;
            return (
              <Pressable
                key={item.role}
                testID={`settings-switch-${item.role}`}
                onPress={() => {
                  loginDemoUser(`${item.role}@school.in`, item.role);
                  navigation.reset({
                    index: 0,
                    routes: [{ name: item.route }],
                  });
                }}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </BerryHeaderLayout>
  );
};

const styles = StyleSheet.create({
  groupCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceBlush,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rowValue: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  toastBox: {
    backgroundColor: colors.surfaceTinted,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  toastText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryDark,
    textAlign: 'center',
  },
  switchCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md + 2,
    gap: spacing.sm,
  },
  switchTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceTinted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  chipTextActive: {
    color: colors.textOnPrimary,
  },
});
