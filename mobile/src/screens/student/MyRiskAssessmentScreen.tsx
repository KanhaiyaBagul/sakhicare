import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { RiskLevel } from '../../types/navigation';
import { colors, radii, spacing } from '../../theme/tokens';
import { BerryHeaderLayout } from '../../components/BerryHeaderLayout';
import { RiskBadge } from '../../components/RiskBadge';

const HISTORY: Array<{ date: string; level: RiskLevel }> = [
  { date: '05 Dec 2026', level: 'Medium' },
  { date: '04 Sep 2026', level: 'Medium' },
  { date: '10 Jun 2026', level: 'Low' },
];

export const MyRiskAssessmentScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <BerryHeaderLayout
      title="My Risk Assessment"
      subtitle="Latest screening | 05 Dec 2026"
      onBack={() => navigation.goBack()}
    >
      <View style={styles.resultCard}>
        <Text style={styles.sectionLabel}>Your result</Text>
        <RiskBadge level="Medium" suffix=" Risk" />
        <Text style={styles.advisory}>
          Extra monitoring is advised. Speak to your teacher or health worker.
        </Text>
      </View>

      <View style={styles.historyCard}>
        <Text style={styles.cardTitle}>History</Text>
        {HISTORY.map((item) => (
          <View key={item.date} style={styles.historyRow}>
            <Text style={styles.historyDate}>{item.date}</Text>
            <RiskBadge level={item.level} />
          </View>
        ))}
      </View>

      <View style={styles.guidanceCard}>
        <Text style={styles.cardTitle}>Guidance</Text>
        <Text style={styles.guidanceText}>
          Eat iron-rich foods daily, drink enough water and track your periods.
        </Text>
      </View>
    </BerryHeaderLayout>
  );
};

const styles = StyleSheet.create({
  resultCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm + 2,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  advisory: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  historyCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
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
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  historyDate: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  guidanceCard: {
    backgroundColor: colors.surfaceTinted,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs + 2,
  },
  guidanceText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
  },
});
