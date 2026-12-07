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
  PERIOD_DURATION_MAX,
  PERIOD_DURATION_MIN,
  usePreInfoStore,
} from '../../store/usePreInfoStore';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'StudentPreInfoDuration'
>;

export const PeriodDurationScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const periodDurationDays = usePreInfoStore((s) => s.periodDurationDays);
  const periodDurationIsDefault = usePreInfoStore(
    (s) => s.periodDurationIsDefault,
  );
  const menarcheStarted = usePreInfoStore((s) => s.menarcheStarted);
  const setPeriodDuration = usePreInfoStore((s) => s.setPeriodDuration);
  const selectPeriodDurationDefault = usePreInfoStore(
    (s) => s.selectPeriodDurationDefault,
  );
  const selectPreMenarche = usePreInfoStore((s) => s.selectPreMenarche);

  const handleContinue = () => {
    if (!menarcheStarted) {
      navigation.navigate('StudentPreInfoComplete');
      return;
    }
    navigation.navigate('StudentPreInfoCycleLength');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <PreInfoHeader step={1} onBack={() => navigation.goBack()} />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>{t('preInfo.step1.title')}</Text>

          <StepperCard
            value={periodDurationDays}
            unitLabel={t('common.days')}
            min={PERIOD_DURATION_MIN}
            max={PERIOD_DURATION_MAX}
            onChange={setPeriodDuration}
            decrementTestID="p1-decrement-btn"
            incrementTestID="p1-increment-btn"
            valueTestID="p1-value-text"
          />

          <View style={styles.optionsBlock}>
            <RadioRow
              testID="p1-dont-know-radio"
              label={t('preInfo.step1.dontKnow')}
              helperText={t('preInfo.step1.dontKnowHelper')}
              selected={menarcheStarted && periodDurationIsDefault}
              onPress={selectPeriodDurationDefault}
            />

            <RadioRow
              testID="p1-pre-menarche-radio"
              label={t('preInfo.step1.preMenarche')}
              selected={!menarcheStarted}
              onPress={selectPreMenarche}
            />
          </View>
        </ScrollView>

        <PrimaryButton
          testID="p1-continue-btn"
          label={t('common.continue')}
          onPress={handleContinue}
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
    gap: spacing.xl + 4,
  },
  title: {
    fontSize: 25,
    lineHeight: 32,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  optionsBlock: {
    gap: spacing.md + 2,
    alignItems: 'center',
  },
});
