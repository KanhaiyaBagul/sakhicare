import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Activity,
  FileText,
  Lightbulb,
  Settings,
  Sparkles,
  User,
} from 'lucide-react-native';
import type { RootStackParamList } from '../../types/navigation';
import { colors, radii, spacing } from '../../theme/tokens';
import { OfflineTopBar } from '../../components/OfflineTopBar';
import { RiskBadge } from '../../components/RiskBadge';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useAppStore } from '../../store/useAppStore';
import { useClinicalStore } from '../../store/useClinicalStore';
import { usePreInfoStore } from '../../store/usePreInfoStore';

export const StudentDashboardScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const activeUser = useAppStore((s) => s.activeUser);
  const studentDraft = usePreInfoStore((s) => s.studentDraft);
  const students = useClinicalStore((s) => s.students);

  const matchedStudent = students.find(
    (s) =>
      (studentDraft?.studentId && s.externalId === studentDraft.studentId) ||
      (activeUser?.identifier &&
        s.name.toLowerCase() === activeUser.identifier.toLowerCase()),
  );

  const firstName =
    studentDraft?.fullName.split(' ')[0] ||
    activeUser?.identifier.split(/[\s@]/)[0] ||
    'Student';
  const latestRisk = matchedStudent?.riskLevel ?? 'Low';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.berryHeader}>
        <OfflineTopBar
          variant="berry"
          rightAction={
            <Pressable
              accessibilityLabel="Settings"
              onPress={() => navigation.navigate('SettingsScreen')}
              style={styles.settingsBtn}
            >
              <Settings size={16} color={colors.textOnPrimary} />
            </Pressable>
          }
        />
        <Text style={styles.greeting}>Hello, {firstName}</Text>
        <Text style={styles.subGreeting}>Your health summary</Text>
      </View>

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          style={styles.summaryCard}
          onPress={() => navigation.navigate('MyRiskAssessment')}
        >
          <Text style={styles.cardLabel}>Latest screening</Text>
          {matchedStudent ? (
            <View style={styles.summaryRow}>
              <RiskBadge level={matchedStudent.riskLevel} suffix=" Risk" />
              <Text style={styles.dateText}>
                Screened on {matchedStudent.screenedOn}
              </Text>
            </View>
          ) : (
            <Text style={styles.dateText}>
              No screening recorded yet. Menstrual baseline saved locally.
            </Text>
          )}
        </Pressable>

        <View style={styles.grid}>
          <Pressable
            style={styles.tile}
            onPress={() => navigation.navigate('MenstrualTracking')}
          >
            <User size={20} color={colors.primary} />
            <Text style={styles.tileLabel}>My profile</Text>
          </Pressable>

          <Pressable
            style={styles.tile}
            onPress={() => navigation.navigate('MyRiskAssessment')}
          >
            <Activity size={20} color={colors.primary} />
            <Text style={styles.tileLabel}>My risk</Text>
          </Pressable>

          <Pressable
            style={styles.tile}
            onPress={() =>
              navigation.navigate('Recommendations', { riskLevel: latestRisk })
            }
          >
            <Sparkles size={20} color={colors.primary} />
            <Text style={styles.tileLabel}>Recommendations</Text>
          </Pressable>

          <Pressable
            style={styles.tile}
            onPress={() => navigation.navigate('HealthReports')}
          >
            <FileText size={20} color={colors.primary} />
            <Text style={styles.tileLabel}>My reports</Text>
          </Pressable>
        </View>

        <View style={styles.tipCard}>
          <View style={styles.tipHeader}>
            <Lightbulb size={18} color={colors.primaryDark} />
            <Text style={styles.tipTitle}>Tip of the day</Text>
          </View>
          <Text style={styles.tipBody}>
            Add lemon to lentils and greens to help your body absorb iron.
          </Text>
        </View>

        <PrimaryButton
          testID="student-ask-know-more-btn"
          label="Ask Know More"
          onPress={() => navigation.navigate('KnowMoreAssistant')}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  berryHeader: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: radii.xl + 4,
    borderBottomRightRadius: radii.xl + 4,
    gap: 4,
  },
  settingsBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  greeting: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textOnPrimary,
  },
  subGreeting: {
    fontSize: 14,
    color: colors.textOnPrimaryMuted,
  },
  body: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.xl,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm + 2,
  },
  cardLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm + 2,
  },
  tile: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md + 2,
    gap: spacing.sm,
  },
  tileLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  tipCard: {
    backgroundColor: colors.surfaceTinted,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs + 2,
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  tipBody: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
  },
});
