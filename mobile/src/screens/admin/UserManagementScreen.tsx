import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors, radii, spacing, touchTargets } from '../../theme/tokens';
import { BerryHeaderLayout } from '../../components/BerryHeaderLayout';
import { PrimaryButton } from '../../components/PrimaryButton';
import {
  type AccountStatus,
  useClinicalStore,
} from '../../store/useClinicalStore';

const STATUS_STYLE: Record<AccountStatus, { bg: string; fg: string }> = {
  Active: { bg: colors.successBg, fg: colors.success },
  Pending: { bg: colors.warningBg, fg: colors.warning },
  Blocked: { bg: colors.dangerBg, fg: colors.danger },
};

export const UserManagementScreen: React.FC = () => {
  const navigation = useNavigation();
  const managedUsers = useClinicalStore((s) => s.managedUsers);
  const approveUser = useClinicalStore((s) => s.approveUser);
  const toggleBlockUser = useClinicalStore((s) => s.toggleBlockUser);
  const assignUserScope = useClinicalStore((s) => s.assignUserScope);

  const [assignTargetId, setAssignTargetId] = useState<string | null>(null);
  const [assignmentInput, setAssignmentInput] = useState('Z.P. High School (8-B, 9-A)');

  const handleSaveAssignment = () => {
    if (assignTargetId && assignmentInput.trim()) {
      assignUserScope(assignTargetId, assignmentInput.trim());
    }
    setAssignTargetId(null);
  };

  return (
    <BerryHeaderLayout
      title="User Management"
      subtitle="Teachers and healthcare workers"
      onBack={() => navigation.goBack()}
      footer={
        <PrimaryButton
          testID="admin-assign-scope-btn"
          label="Assign school & classes"
          onPress={() => {
            const firstPending =
              managedUsers.find((u) => u.status === 'Pending') ??
              managedUsers[0];
            setAssignTargetId(firstPending.id);
          }}
        />
      }
    >
      <View style={styles.list}>
        {managedUsers.map((user) => {
          const badge = STATUS_STYLE[user.status];
          return (
            <View key={user.id} style={styles.card}>
              <View style={styles.topRow}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{user.name[0]}</Text>
                </View>
                <View style={styles.flex}>
                  <Text style={styles.name}>{user.name}</Text>
                  <Text style={styles.meta}>
                    {user.role} | {user.assignment}
                  </Text>
                </View>
                <View
                  style={[styles.statusPill, { backgroundColor: badge.bg }]}
                >
                  <Text style={[styles.statusText, { color: badge.fg }]}>
                    {user.status}
                  </Text>
                </View>
              </View>

              <View style={styles.actionsRow}>
                {user.status === 'Pending' ? (
                  <Pressable
                    testID={`approve-user-${user.id}`}
                    style={styles.approveBtn}
                    onPress={() => approveUser(user.id)}
                  >
                    <Text style={styles.approveBtnText}>Approve</Text>
                  </Pressable>
                ) : (
                  <Pressable
                    style={styles.secondaryBtn}
                    onPress={() => toggleBlockUser(user.id)}
                  >
                    <Text style={styles.secondaryBtnText}>
                      {user.status === 'Blocked' ? 'Unblock' : 'Suspend'}
                    </Text>
                  </Pressable>
                )}

                <Pressable
                  style={styles.secondaryBtn}
                  onPress={() => {
                    setAssignmentInput(
                      user.role === 'Teacher' ? '8-B, 9-A' : 'PHC Karjat',
                    );
                    setAssignTargetId(user.id);
                  }}
                >
                  <Text style={styles.secondaryBtnText}>Assign scope</Text>
                </Pressable>
              </View>
            </View>
          );
        })}
      </View>

      <Modal visible={Boolean(assignTargetId)} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Assign school & classes</Text>
            <TextInput
              style={styles.modalInput}
              value={assignmentInput}
              onChangeText={setAssignmentInput}
              placeholder="e.g. Z.P. High School (8-B, 9-A)"
              placeholderTextColor={colors.textMuted}
            />
            <PrimaryButton label="Save & Activate" onPress={handleSaveAssignment} />
            <PrimaryButton
              label="Cancel"
              variant="outlined"
              onPress={() => setAssignTargetId(null)}
            />
          </View>
        </View>
      </Modal>
    </BerryHeaderLayout>
  );
};

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm + 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceBadge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  flex: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  meta: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  statusPill: {
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  approveBtn: {
    flex: 1,
    minHeight: 36,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  approveBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textOnPrimary,
  },
  secondaryBtn: {
    flex: 1,
    minHeight: 36,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceTinted,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(14, 15, 21, 0.48)',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    gap: spacing.md,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  modalInput: {
    minHeight: touchTargets.minHeight,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    fontSize: 14,
    color: colors.textPrimary,
  },
});
