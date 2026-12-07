import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types/navigation';
import { colors, radii, spacing } from '../../theme/tokens';
import { BerryHeaderLayout } from '../../components/BerryHeaderLayout';
import { StatTile } from '../../components/StatTile';
import { RiskBadge } from '../../components/RiskBadge';
import { useClinicalStore } from '../../store/useClinicalStore';

type Props = NativeStackScreenProps<RootStackParamList, 'MenstrualTracking'>;

const WEEK_BARS = [
  { day: 'M', height: 34 },
  { day: 'T', height: 52 },
  { day: 'W', height: 28 },
  { day: 'T', height: 64 },
  { day: 'F', height: 48 },
  { day: 'S', height: 38 },
  { day: 'S', height: 24 },
];

export const MenstrualTrackingScreen: React.FC<Props> = ({ navigation }) => {
  const students = useClinicalStore((s) => s.students);
  const recent = students.slice(0, 4);

  return (
    <BerryHeaderLayout
      title="Menstrual Tracking"
      subtitle="Class 8-B overview"
      onBack={() => navigation.goBack()}
    >
      <View style={styles.chartCard}>
        <Text style={styles.cardTitle}>Cycle regularity</Text>
        <View style={styles.barsRow}>
          {WEEK_BARS.map((bar, idx) => (
            <View key={idx} style={styles.barCol}>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { height: bar.height }]} />
              </View>
              <Text style={styles.dayLabel}>{bar.day}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.statsRow}>
        <StatTile value={14} label="Irregular periods" tone="medium" />
        <StatTile value={9} label="Heavy flow" tone="high" />
      </View>

      <Text style={styles.sectionTitle}>Recent entries</Text>
      <View style={styles.list}>
        {recent.map((s) => (
          <Pressable
            key={s.id}
            style={styles.entryCard}
            onPress={() =>
              navigation.navigate('StudentHealthRecord', { studentId: s.id })
            }
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{s.name[0]}</Text>
            </View>
            <View style={styles.flex}>
              <Text style={styles.entryName}>{s.name}</Text>
              <Text style={styles.entrySub}>
                Period started {s.lastPeriodDate}
              </Text>
            </View>
            <RiskBadge level={s.riskLevel} />
          </Pressable>
        ))}
      </View>
    </BerryHeaderLayout>
  );
};

const styles = StyleSheet.create({
  chartCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 92,
    paddingTop: spacing.sm,
  },
  barCol: {
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  barTrack: {
    width: 18,
    height: 68,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceTinted,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
  dayLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm + 2,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  list: {
    gap: spacing.sm + 2,
  },
  entryCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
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
  entryName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  entrySub: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});
