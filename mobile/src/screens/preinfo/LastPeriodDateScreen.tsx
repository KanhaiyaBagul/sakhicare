import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types/navigation';
import { colors, radii, spacing } from '../../theme/tokens';
import { PreInfoHeader } from '../../components/PreInfoHeader';
import { RadioRow } from '../../components/RadioRow';
import { PrimaryButton } from '../../components/PrimaryButton';
import { usePreInfoStore } from '../../store/usePreInfoStore';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'StudentPreInfoLastPeriod'
>;

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export const LastPeriodDateScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const lmpDate = usePreInfoStore((s) => s.lmpDate);
  const lmpUnknown = usePreInfoStore((s) => s.lmpUnknown);
  const setLmpDate = usePreInfoStore((s) => s.setLmpDate);
  const selectLmpUnknown = usePreInfoStore((s) => s.selectLmpUnknown);

  const today = useMemo(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      day: now.getDate(),
      iso: toIsoDate(now.getFullYear(), now.getMonth(), now.getDate()),
    };
  }, []);

  const [viewYear, setViewYear] = useState(today.year);
  const [viewMonth, setViewMonth] = useState(today.month);

  const isCurrentMonth =
    viewYear === today.year && viewMonth === today.month;

  const calendarCells = useMemo(() => {
    const firstDayWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<number | null> = [];
    for (let i = 0; i < firstDayWeekday; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(d);
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    return cells;
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (isCurrentMonth) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const canContinue = Boolean(lmpDate) || lmpUnknown;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <PreInfoHeader step={3} onBack={() => navigation.goBack()} />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerText}>
            <Text style={styles.title}>{t('preInfo.step3.title')}</Text>
            <Text style={styles.subtitle}>{t('preInfo.step3.subtitle')}</Text>
          </View>

          <View style={styles.calendarCard}>
            <View style={styles.monthBar}>
              <Pressable
                testID="p3-prev-month"
                accessibilityRole="button"
                onPress={goPrevMonth}
                style={styles.monthNavBtn}
              >
                <ChevronLeft size={20} color={colors.textPrimary} />
              </Pressable>

              <Text style={styles.monthTitle}>
                {MONTH_NAMES[viewMonth]} {viewYear}
              </Text>

              <Pressable
                testID="p3-next-month"
                accessibilityRole="button"
                disabled={isCurrentMonth}
                onPress={goNextMonth}
                style={[
                  styles.monthNavBtn,
                  isCurrentMonth && { opacity: 0.3 },
                ]}
              >
                <ChevronRight size={20} color={colors.textPrimary} />
              </Pressable>
            </View>

            <View style={styles.weekdayRow}>
              {WEEKDAYS.map((day, idx) => (
                <Text key={idx} style={styles.weekdayLabel}>
                  {day}
                </Text>
              ))}
            </View>

            <View style={styles.daysGrid}>
              {calendarCells.map((dayNum, idx) => {
                if (dayNum === null) {
                  return <View key={`empty-${idx}`} style={styles.dayCell} />;
                }

                const iso = toIsoDate(viewYear, viewMonth, dayNum);
                const isFuture = iso > today.iso;
                const isToday = iso === today.iso;
                const isSelected = lmpDate === iso;

                return (
                  <Pressable
                    key={iso}
                    testID={`p3-day-${iso}`}
                    disabled={isFuture}
                    onPress={() => setLmpDate(iso)}
                    style={styles.dayCell}
                  >
                    <View
                      style={[
                        styles.dayCircle,
                        isSelected && styles.dayCircleSelected,
                        isToday && !isSelected && styles.dayCircleToday,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          isFuture && styles.dayTextFuture,
                          isSelected && styles.dayTextSelected,
                        ]}
                      >
                        {dayNum}
                      </Text>
                    </View>
                    {isToday ? (
                      <Text style={styles.todayTag}>{t('common.today')}</Text>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </View>

          <RadioRow
            testID="p3-dont-remember-radio"
            label={t('preInfo.step3.dontRemember')}
            selected={lmpUnknown}
            onPress={selectLmpUnknown}
          />
        </ScrollView>

        <PrimaryButton
          testID="p3-continue-btn"
          label={t('common.continue')}
          disabled={!canContinue}
          onPress={() => navigation.navigate('StudentPreInfoComplete')}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    justifyContent: 'space-between',
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.xl,
  },
  headerText: {
    gap: spacing.sm,
  },
  title: {
    fontSize: 25,
    lineHeight: 32,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  calendarCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.md + 2,
    gap: spacing.md,
  },
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceBlush,
  },
  monthNavBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  weekdayRow: {
    flexDirection: 'row',
  },
  weekdayLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.2857%',
    alignItems: 'center',
    paddingVertical: 4,
    minHeight: 46,
  },
  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleSelected: {
    backgroundColor: colors.primary,
  },
  dayCircleToday: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.surfaceTinted,
  },
  dayText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  dayTextFuture: {
    color: colors.textMuted,
    opacity: 0.45,
  },
  dayTextSelected: {
    color: colors.textOnPrimary,
    fontWeight: '800',
  },
  todayTag: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primaryDark,
    marginTop: 1,
  },
});
