import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RiskLevel, RootStackParamList } from '../../types/navigation';
import { colors, radii, spacing } from '../../theme/tokens';
import { BerryHeaderLayout } from '../../components/BerryHeaderLayout';
import { RiskBadge } from '../../components/RiskBadge';
import { useClinicalStore } from '../../store/useClinicalStore';

export const HighRiskStudentsScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const students = useClinicalStore((s) => s.students);
  const addFollowUpForStudent = useClinicalStore(
    (s) => s.addFollowUpForStudent,
  );
  const [tier, setTier] = useState<Extract<RiskLevel, 'High' | 'Medium'>>(
    'High',
  );

  const filtered = useMemo(
    () => students.filter((s) => s.riskLevel === tier),
    [students, tier],
  );

  return (
    <BerryHeaderLayout
      title="High-Risk Students"
      subtitle={`${filtered.length} need review`}
      onBack={() => navigation.goBack()}
    >
      <View style={styles.filterRow}>
        {(['High', 'Medium'] as const).map((level) => {
          const active = tier === level;
          return (
            <Pressable
              key={level}
              onPress={() => setTier(level)}
              style={[styles.pill, active && styles.pillActive]}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>
                {level}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.list}>
        {filtered.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.meta}>
              No {tier.toLowerCase()}-risk students recorded yet.
            </Text>
          </View>
        ) : (
          filtered.map((student) => (
            <View key={student.id} style={styles.card}>
              <View style={styles.rowTop}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{student.name[0]}</Text>
                </View>
                <View style={styles.flex}>
                  <Text style={styles.name}>{student.name}</Text>
                  <Text style={styles.meta}>
                    {student.school} | {student.classSection}
                  </Text>
                </View>
                <RiskBadge level={student.riskLevel} />
              </View>

              <View style={styles.btnRow}>
                <Pressable
                  style={styles.updateBtn}
                  onPress={() => {
                    addFollowUpForStudent(student.id);
                    navigation.navigate('FollowUpManagement');
                  }}
                >
                  <Text style={styles.updateBtnText}>Update follow-up</Text>
                </Pressable>
                <Pressable
                  style={styles.recordBtn}
                  onPress={() =>
                    navigation.navigate('StudentHealthRecord', {
                      studentId: student.id,
                    })
                  }
                >
                  <Text style={styles.recordBtnText}>View record</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </View>
    </BerryHeaderLayout>
  );
};

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  pill: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  pillTextActive: {
    color: colors.textOnPrimary,
  },
  list: {
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md + 2,
    gap: spacing.md,
  },
  rowTop: {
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
  btnRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  updateBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  updateBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textOnPrimary,
  },
  recordBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceTinted,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryDark,
  },
});
