import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types/navigation';
import { colors, spacing } from '../../theme/tokens';
import { PreInfoHeader } from '../../components/PreInfoHeader';
import { StepperCard } from '../../components/StepperCard';
import { RadioRow } from '../../components/RadioRow';
import { PrimaryButton } from '../../components/PrimaryButton';
import {
  CYCLE_LENGTH_MAX,
  CYCLE_LENGTH_MIN,
  usePreInfoStore,
} from '../../store/usePreInfoStore';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'StudentPreInfoCycleLength'
>;

export const CycleLengthScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const cycleLengthDays = usePreInfoStore((s) => s.cycleLengthDays);
  const cycleLengthIsDefault = usePreInfoStore((s) => s.cycleLengthIsDefault);
  const setCycleLength = usePreInfoStore((s) => s.setCycleLength);
  const selectCycleLengthDefault = usePreInfoStore(
    (s) => s.selectCycleLengthDefault,
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <PreInfoHeader step={2} onBack={() => navigation.goBack()} />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerText}>
            <Text style={styles.title}>{t('preInfo.step2.title')}</Text>
            <Text style={styles.subtitle}>{t('preInfo.step2.subtitle')}</Text>
          </View>

          <StepperCard
            value={cycleLengthDays}
            unitLabel={t('common.days')}
            min={CYCLE_LENGTH_MIN}
            max={CYCLE_LENGTH_MAX}
            onChange={setCycleLength}
            decrementTestID="p2-decrement-btn"
            incrementTestID="p2-increment-btn"
            valueTestID="p2-value-text"
          />

          <RadioRow
            testID="p2-dont-know-radio"
            label={t('preInfo.step2.dontKnow')}
            helperText={t('preInfo.step2.dontKnowHelper')}
            selected={cycleLengthIsDefault}
            onPress={selectCycleLengthDefault}
          />
        </ScrollView>

        <PrimaryButton
          testID="p2-continue-btn"
          label={t('common.continue')}
          onPress={() => navigation.navigate('StudentPreInfoLastPeriod')}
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
    paddingTop: spacing.xl,
    gap: spacing.xl + 2,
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
});
