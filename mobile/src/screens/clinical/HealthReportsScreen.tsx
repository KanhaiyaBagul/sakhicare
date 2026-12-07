import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { FileText } from 'lucide-react-native';
import { colors, radii, spacing } from '../../theme/tokens';
import { BerryHeaderLayout } from '../../components/BerryHeaderLayout';
import { PrimaryButton } from '../../components/PrimaryButton';
import {
  type HealthReportItem,
  useClinicalStore,
} from '../../store/useClinicalStore';

export const HealthReportsScreen: React.FC = () => {
  const navigation = useNavigation();
  const reports = useClinicalStore((s) => s.reports);
  const students = useClinicalStore((s) => s.students);
  const generateReportForStudent = useClinicalStore(
    (s) => s.generateReportForStudent,
  );
  const [openedReport, setOpenedReport] = useState<HealthReportItem | null>(
    null,
  );

  const handleGenerateNew = () => {
    const target = students[0];
    const created = generateReportForStudent(target?.id);
    setOpenedReport(created);
  };

  return (
    <BerryHeaderLayout
      title="Health Reports"
      subtitle="PDF, stored offline"
      onBack={() => navigation.goBack()}
      footer={
        <PrimaryButton
          testID="reports-generate-btn"
          label="Generate new report"
          onPress={handleGenerateNew}
        />
      }
    >
      <View style={styles.list}>
        {reports.map((report) => (
          <View key={report.id} style={styles.card}>
            <View style={styles.pdfIcon}>
              <FileText size={18} color={colors.primaryDark} />
              <Text style={styles.pdfTag}>PDF</Text>
            </View>
            <View style={styles.flex}>
              <Text style={styles.reportTitle}>{report.title}</Text>
              <Text style={styles.reportSub}>{report.subtitle}</Text>
            </View>
            <Pressable
              testID={`open-report-${report.id}`}
              style={styles.openBtn}
              onPress={() => setOpenedReport(report)}
            >
              <Text style={styles.openBtnText}>Open</Text>
            </Pressable>
          </View>
        ))}
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoText}>
          Each report includes Student info and ID, school and class, menstrual
          history, symptoms, nutrition, Hb if available, risk category,
          recommendations, screening date and consultation guidance.
        </Text>
      </View>

      <Modal visible={Boolean(openedReport)} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {openedReport?.title} — Offline PDF Preview
            </Text>
            <Text style={styles.modalBody}>{openedReport?.summaryText}</Text>
            <PrimaryButton
              label="Close preview"
              onPress={() => setOpenedReport(null)}
            />
          </View>
        </View>
      </Modal>
    </BerryHeaderLayout>
  );
};

const styles = StyleSheet.create({
  list: {
    gap: spacing.sm + 2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  pdfIcon: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceBadge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pdfTag: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  flex: {
    flex: 1,
    gap: 2,
  },
  reportTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  reportSub: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  openBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceTinted,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  openBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  infoCard: {
    backgroundColor: colors.surfaceTinted,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  infoText: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(14, 15, 21, 0.5)',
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
    fontSize: 17,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  modalBody: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.textPrimary,
    backgroundColor: colors.background,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
