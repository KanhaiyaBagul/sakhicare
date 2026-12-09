import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Clock, ShieldAlert } from 'lucide-react-native';
import type { RootStackParamList } from '../types/navigation';
import { colors, radii, spacing } from '../theme/tokens';
import { BerryHeaderLayout } from '../components/BerryHeaderLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { authService } from '../services/authService';
import { useAppStore } from '../store/useAppStore';

type Props = NativeStackScreenProps<RootStackParamList, 'PendingApproval'>;

export const PendingApprovalScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const { uid, email, role, offlineCreated } = route.params;
  const setAuthenticatedUser = useAppStore((s) => s.setAuthenticatedUser);
  const logoutDemoUser = useAppStore((s) => s.logoutDemoUser);
  const [checking, setChecking] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const targetTabs =
    role === 'healthcare_worker' ? 'HealthcareTabs' : 'TeacherTabs';

  const handleCheckStatus = async () => {
    setChecking(true);
    setStatusMessage(null);
    const res = await authService.refreshApprovalStatus(uid);
    setChecking(false);

    if (!res.ok) {
      setStatusMessage(res.error);
      return;
    }

    if (res.profile.status === 'active') {
      setAuthenticatedUser({
        uid: res.profile.uid,
        identifier: res.profile.email,
        role: res.profile.role,
        status: 'active',
        schoolId: res.profile.schoolId,
      });
      navigation.reset({
        index: 0,
        routes: [{ name: targetTabs }],
      });
      return;
    }

    if (res.profile.status === 'blocked') {
      setStatusMessage('This account has been suspended by an administrator.');
      return;
    }

    setStatusMessage(
      'Still awaiting Administrator approval and school/class assignment.',
    );
  };

  const handleDemoPreview = () => {
    setAuthenticatedUser({
      uid,
      identifier: email,
      role,
      status: 'active',
      schoolId: 'zp-high-school',
    });
    navigation.reset({
      index: 0,
      routes: [{ name: targetTabs }],
    });
  };

  const handleLogout = async () => {
    await authService.logout();
    logoutDemoUser();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Welcome' }],
    });
  };

  return (
    <BerryHeaderLayout
      title="Pending Admin Approval"
      subtitle={email}
      onBack={() => void handleLogout()}
      footer={
        <View style={styles.footer}>
          <PrimaryButton
            testID="pending-check-status-btn"
            label={checking ? 'Checking status...' : 'Refresh approval status'}
            disabled={checking}
            onPress={() => void handleCheckStatus()}
          />
          <PrimaryButton
            testID="pending-demo-preview-btn"
            label="Preview Offline Demo Dashboard"
            variant="outlined"
            onPress={handleDemoPreview}
          />
          <PrimaryButton
            testID="pending-logout-btn"
            label="Logout"
            variant="outlined"
            onPress={() => void handleLogout()}
          />
        </View>
      }
    >
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <Clock size={30} color={colors.warning} />
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {offlineCreated
              ? 'Saved Offline • Firebase Sync Pending'
              : 'Status: Pending Verification'}
          </Text>
        </View>
        <Text style={styles.heading}>
          {offlineCreated
            ? 'Registered offline on this device'
            : 'Administrator approval required'}
        </Text>
        <Text style={styles.body}>
          {offlineCreated
            ? `Your ${role === 'healthcare_worker' ? 'Healthcare Worker' : 'Teacher'} registration was saved locally in SQLite because internet is unavailable. You can preview the offline dashboard now, and register/sign in online when connected so an Admin can activate cloud sync.`
            : `Your ${role === 'healthcare_worker' ? 'Healthcare Worker' : 'Teacher'} account has been created in Firebase with status pending. An Admin must activate your profile and assign your school/classes before cloud sync and school records unlock.`}
        </Text>
      </View>

      <View style={styles.gateNotice}>
        <ShieldAlert size={18} color={colors.primaryDark} />
        <Text style={styles.gateText}>
          Firestore Security Rules block clinical reads and sync_outbox pushes
          until an Admin sets your account status to active.
        </Text>
      </View>

      {statusMessage ? (
        <View style={styles.statusBox}>
          <Text style={styles.statusText}>{statusMessage}</Text>
        </View>
      ) : null}
    </BerryHeaderLayout>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
    backgroundColor: colors.warningBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    backgroundColor: colors.warningBg,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.warning,
  },
  heading: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  bold: {
    fontWeight: '800',
    color: colors.textPrimary,
  },
  gateNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm + 2,
    backgroundColor: colors.surfaceTinted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md + 2,
  },
  gateText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  statusBox: {
    backgroundColor: colors.surfaceBadge,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryDark,
    textAlign: 'center',
  },
  footer: {
    gap: spacing.sm,
  },
});
