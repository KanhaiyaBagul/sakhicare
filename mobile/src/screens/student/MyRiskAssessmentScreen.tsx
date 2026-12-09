import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors, radii, spacing } from '../../theme/tokens';
import { BerryHeaderLayout } from '../../components/BerryHeaderLayout';
import { RiskBadge } from '../../components/RiskBadge';
import { useAppStore } from '../../store/useAppStore';
import { useClinicalStore } from '../../store/useClinicalStore';
import { usePreInfoStore } from '../../store/usePreInfoStore';

export const MyRiskAssessmentScreen: React.FC = () => {
  const navigation = useNavigation();
  const activeUser = useAppStore((s) => s.activeUser);
  const studentDraft = usePreInfoStore((s) => s.studentDraft);
  const students = useClinicalStore((s) => s.students);

  const matched = students.find(
    (s) =>
      (studentDraft?.studentId && s.externalId === studentDraft.studentId) ||
      (activeUser?.identifier &&
        s.name.toLowerCase() === activeUser.identifier.toLowerCase()),
  );

  return (
    <BerryHeaderLayout
      title="My Risk Assessment"
      subtitle={
        matched
          ? `Latest screening | ${matched.screenedOn}`
          : 'No screening recorded yet'
      }
      onBack={() => navigation.goBack()}
    >
      <View style={styles.resultCard}>
        <Text style={styles.sectionLabel}>Your result</Text>
        {matched ? (
          <>
            <RiskBadge level={matched.riskLevel} suffix=" Risk" />
            <Text style={styles.advisory}>
              {matched.riskLevel === 'High'
                ? 'Priority follow-up is advised. Please consult your teacher or PHC health worker.'
                : matched.riskLevel === 'Medium'
                  ? 'Extra monitoring is advised. Speak to your teacher or health worker.'
                  : 'Low preliminary risk. Keep tracking your cycles and iron-rich meals.'}
            </Text>
          </>
        ) : (
          <Text style={styles.advisory}>
            No health screening has been logged yet. Ask your school teacher to
            complete a screening or sync existing school records.
          </Text>
        )}
      </View>

      <View style={styles.historyCard}>
        <Text style={styles.cardTitle}>History</Text>
        {matched ? (
          <View style={styles.historyRow}>
            <Text style={styles.historyDate}>{matched.screenedOn}</Text>
            <RiskBadge level={matched.riskLevel} />
          </View>
        ) : (
          <Text style={styles.advisory}>No past screenings available.</Text>
        )}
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
