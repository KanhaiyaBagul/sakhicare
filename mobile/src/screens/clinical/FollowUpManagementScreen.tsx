import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types/navigation';
import { colors, radii, spacing, touchTargets } from '../../theme/tokens';
import { BerryHeaderLayout } from '../../components/BerryHeaderLayout';
import { RiskBadge } from '../../components/RiskBadge';
import { PrimaryButton } from '../../components/PrimaryButton';
import {
  type FollowUpStatus,
  useClinicalStore,
} from '../../store/useClinicalStore';

const STATUS_TABS: FollowUpStatus[] = ['Pending', 'Scheduled', 'Completed'];

export const FollowUpManagementScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const followUps = useClinicalStore((s) => s.followUps);
  const markFollowUpDone = useClinicalStore((s) => s.markFollowUpDone);
  const addFollowUpNote = useClinicalStore((s) => s.addFollowUpNote);

  const [tab, setTab] = useState<FollowUpStatus>('Pending');
  const [noteTargetId, setNoteTargetId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const filtered = useMemo(
    () => followUps.filter((f) => f.status === tab),
    [followUps, tab],
  );
  const pendingCount = followUps.filter((f) => f.status === 'Pending').length;

  const saveNote = () => {
    if (noteTargetId && noteDraft.trim()) {
      addFollowUpNote(noteTargetId, noteDraft);
    }
    setNoteDraft('');
    setNoteTargetId(null);
  };

  return (
    <BerryHeaderLayout
      title="Follow-up Management"
      subtitle={`${pendingCount + 6} pending`}
      onBack={() => navigation.goBack()}
    >
      <View style={styles.tabsRow}>
        {STATUS_TABS.map((status) => {
          const active = tab === status;
          return (
            <Pressable
              key={status}
              testID={`followup-tab-${status}`}
              onPress={() => setTab(status)}
              style={[styles.tabPill, active && styles.tabPillActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {status}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.list}>
        {filtered.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No {tab.toLowerCase()} follow-ups right now.
            </Text>
          </View>
        ) : (
          filtered.map((item) => (
            <View key={item.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.studentName}>{item.studentName}</Text>
                <RiskBadge level={item.riskLevel} />
              </View>
              <Text style={styles.actionText}>
                {item.action} • {item.dueDate}
              </Text>
              {item.notes.map((n, idx) => (
                <Text key={idx} style={styles.noteLine}>
                  Note: {n}
                </Text>
              ))}
              <View style={styles.btnRow}>
                {item.status !== 'Completed' ? (
                  <Pressable
                    testID={`followup-done-${item.id}`}
                    style={styles.actionBtnPrimary}
                    onPress={() => markFollowUpDone(item.id)}
                  >
                    <Text style={styles.actionBtnPrimaryText}>Mark done</Text>
                  </Pressable>
                ) : null}
                <Pressable
                  testID={`followup-note-${item.id}`}
                  style={styles.actionBtnSecondary}
                  onPress={() => setNoteTargetId(item.id)}
                >
                  <Text style={styles.actionBtnSecondaryText}>Add note</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </View>

      <Modal visible={Boolean(noteTargetId)} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add follow-up note</Text>
            <TextInput
              style={styles.modalInput}
              value={noteDraft}
              onChangeText={setNoteDraft}
              placeholder="e.g., Called guardian, PHC visit planned"
              placeholderTextColor={colors.textMuted}
              multiline
            />
            <PrimaryButton label="Save note" onPress={saveNote} />
            <PrimaryButton
              label="Cancel"
              variant="outlined"
              onPress={() => {
                setNoteDraft('');
                setNoteTargetId(null);
              }}
            />
          </View>
        </View>
      </Modal>
    </BerryHeaderLayout>
  );
};

const styles = StyleSheet.create({
  tabsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  tabPill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  tabPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  tabTextActive: {
    color: colors.textOnPrimary,
  },
  list: {
    gap: spacing.md,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md + 2,
    gap: spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  studentName: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  noteLine: {
    fontSize: 12,
    color: colors.primaryDark,
    backgroundColor: colors.surfaceTinted,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  btnRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: 2,
  },
  actionBtnPrimary: {
    flex: 1,
    minHeight: 40,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnPrimaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textOnPrimary,
  },
  actionBtnSecondary: {
    flex: 1,
    minHeight: 40,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceTinted,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnSecondaryText: {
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
    minHeight: touchTargets.minHeight * 1.6,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
    fontSize: 14,
    color: colors.textPrimary,
    textAlignVertical: 'top',
  },
});
