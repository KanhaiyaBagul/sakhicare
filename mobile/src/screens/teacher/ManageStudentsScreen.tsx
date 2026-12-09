import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Plus, Search } from 'lucide-react-native';
import type { RiskLevel, RootStackParamList } from '../../types/navigation';
import { colors, radii, spacing, touchTargets } from '../../theme/tokens';
import { BerryHeaderLayout } from '../../components/BerryHeaderLayout';
import { RiskBadge } from '../../components/RiskBadge';
import { useClinicalStore } from '../../store/useClinicalStore';

const RISK_FILTERS: Array<'All' | RiskLevel> = ['All', 'Low', 'Medium', 'High'];

export const ManageStudentsScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route =
    useRoute<RouteProp<RootStackParamList, 'ManageStudents'>>();
  const students = useClinicalStore((s) => s.students);
  const resetWizardDraft = useClinicalStore((s) => s.resetWizardDraft);

  const [query, setQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<'All' | RiskLevel>(
    route.params?.initialRisk ?? 'All',
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (riskFilter !== 'All' && s.riskLevel !== riskFilter) return false;
      if (route.params?.schoolFilter && s.school !== route.params.schoolFilter) {
        return false;
      }
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.externalId.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.classSection.toLowerCase().includes(q)
      );
    });
  }, [students, query, riskFilter, route.params?.schoolFilter]);

  return (
    <View style={styles.root}>
      <BerryHeaderLayout
        title="Manage Students"
        subtitle={`${students.length} registered${
          route.params?.schoolFilter ? ` • ${route.params.schoolFilter}` : ''
        }`}
        onBack={() => navigation.goBack()}
      >
        <View style={styles.searchBox}>
          <Search size={18} color={colors.textSecondary} />
          <TextInput
            testID="manage-students-search"
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search name or ID"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <View style={styles.filterRow}>
          {RISK_FILTERS.map((filter) => {
            const active = riskFilter === filter;
            return (
              <Pressable
                key={filter}
                testID={`filter-risk-${filter}`}
                onPress={() => setRiskFilter(filter)}
                style={[styles.filterPill, active && styles.filterPillActive]}
              >
                <Text
                  style={[
                    styles.filterText,
                    active && styles.filterTextActive,
                  ]}
                >
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                No students registered yet. Tap + to add a student.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              testID={`student-row-${item.id}`}
              style={styles.studentCard}
              onPress={() =>
                navigation.navigate('StudentHealthRecord', {
                  studentId: item.id,
                })
              }
            >
              <View style={styles.initialCircle}>
                <Text style={styles.initialText}>{item.name[0]}</Text>
              </View>
              <View style={styles.infoCol}>
                <Text style={styles.studentName}>{item.name}</Text>
                <Text style={styles.studentMeta}>
                  ID {item.externalId} | {item.classSection}
                </Text>
              </View>
              <RiskBadge level={item.riskLevel} />
            </Pressable>
          )}
        />
      </BerryHeaderLayout>

      <Pressable
        testID="manage-students-fab"
        accessibilityLabel="Add student"
        onPress={() => {
          resetWizardDraft();
          navigation.navigate('AddStudentInfo');
        }}
        style={styles.fab}
      >
        <Plus size={24} color={colors.textOnPrimary} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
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
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  searchBox: {
    minHeight: touchTargets.minHeight - 4,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  filterPill: {
    paddingHorizontal: spacing.md + 2,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  filterTextActive: {
    color: colors.textOnPrimary,
  },
  list: {
    gap: spacing.sm + 2,
    paddingBottom: 72,
  },
  studentCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  initialCircle: {
    width: 42,
    height: 42,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceBadge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  infoCol: {
    flex: 1,
    gap: 2,
  },
  studentName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  studentMeta: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
});
