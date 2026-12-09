import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AlertTriangle, CheckCircle2 } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types/navigation';
import { colors, radii, spacing } from '../../theme/tokens';
import { BerryHeaderLayout } from '../../components/BerryHeaderLayout';
import { RiskBadge } from '../../components/RiskBadge';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useClinicalStore } from '../../store/useClinicalStore';

type Props = NativeStackScreenProps<RootStackParamList, 'AIRiskAssessment'>;

export const AIRiskAssessmentScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const students = useClinicalStore((s) => s.students);
  const student =
    students.find((s) => s.id === route.params.studentId) ?? students[0];

  if (!student) {
    return (
      <BerryHeaderLayout
        title="Anemia Risk Assessment"
        subtitle="No student selected"
        onBack={() => navigation.goBack()}
      >
        <View style={styles.resultCard}>
          <Text style={styles.resultLabel}>No screening record yet</Text>
          <Text style={styles.disclaimerText}>
            Add and screen a student first to view their risk assessment.
          </Text>
        </View>
      </BerryHeaderLayout>
    );
  }

  return (
    <BerryHeaderLayout
      title="Anemia Risk Assessment"
      subtitle={`${student.name} | ID ${student.externalId}`}
      onBack={() => navigation.goBack()}
      footer={
        <PrimaryButton
          testID="risk-view-recommendations-btn"
          label="View recommendations"
          onPress={() =>
            navigation.navigate('Recommendations', {
              studentId: student.id,
              riskLevel: student.riskLevel,
            })
          }
        />
      }
    >
      <View style={styles.resultCard}>
        <Text style={styles.resultLabel}>Screening result</Text>
        <View style={styles.meterTrack}>
          <View
            style={[
              styles.meterSeg,
              styles.meterLow,
              student.riskLevel === 'Low' && styles.meterActive,
            ]}
          />
          <View
            style={[
              styles.meterSeg,
              styles.meterMed,
              student.riskLevel === 'Medium' && styles.meterActive,
            ]}
          />
          <View
            style={[
              styles.meterSeg,
              styles.meterHigh,
              student.riskLevel === 'High' && styles.meterActive,
            ]}
          />
        </View>

        <RiskBadge level={student.riskLevel} suffix=" Risk" />

        <View style={styles.disclaimerBox}>
          <AlertTriangle size={15} color={colors.warning} />
          <Text style={styles.disclaimerText}>
            Screening support only. This is not a medical diagnosis.
          </Text>
        </View>
      </View>

      <View style={styles.factorsCard}>
        <Text style={styles.sectionTitle}>Contributing factors</Text>
        {student.contributingFactors.map((factor, idx) => (
          <View key={idx} style={styles.factorRow}>
            <CheckCircle2 size={16} color={colors.primary} />
            <Text style={styles.factorText}>{factor}</Text>
          </View>
        ))}
      </View>

      <View style={styles.guidanceBanner}>
        <Text style={styles.guidanceText}>
          {student.riskLevel === 'High'
            ? 'Recommend medical consultation at the nearest PHC or hospital.'
            : student.riskLevel === 'Medium'
              ? 'Schedule diet counseling and re-screen in 4 weeks.'
              : 'Continue balanced iron-rich nutrition and routine tracking.'}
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
    gap: spacing.md,
  },
  resultLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  meterTrack: {
    flexDirection: 'row',
    gap: 6,
    height: 10,
  },
  meterSeg: {
    flex: 1,
    borderRadius: radii.pill,
    opacity: 0.25,
  },
  meterLow: { backgroundColor: colors.success },
  meterMed: { backgroundColor: colors.warning },
  meterHigh: { backgroundColor: colors.danger },
  meterActive: { opacity: 1 },
  disclaimerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.warningBg,
    borderRadius: radii.md,
    padding: spacing.sm + 4,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: colors.warning,
  },
  factorsCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm + 2,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  factorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  factorText: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
  },
  guidanceBanner: {
    backgroundColor: colors.surfaceTinted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md + 2,
  },
  guidanceText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.primaryDark,
  },
});
