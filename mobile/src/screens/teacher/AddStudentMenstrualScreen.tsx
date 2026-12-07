import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types/navigation';
import { colors, radii, spacing } from '../../theme/tokens';
import { BerryHeaderLayout } from '../../components/BerryHeaderLayout';
import { FormInput } from '../../components/FormInput';
import { ChipSelector } from '../../components/ChipSelector';
import { PrimaryButton } from '../../components/PrimaryButton';
import {
  type MenstrualFlow,
  useClinicalStore,
} from '../../store/useClinicalStore';

type Props = NativeStackScreenProps<RootStackParamList, 'AddStudentMenstrual'>;

const FLOW_OPTIONS: readonly MenstrualFlow[] = ['Light', 'Normal', 'Heavy'];
const MENSTRUAL_SYMPTOMS = [
  'Cramps',
  'Back pain',
  'Mood changes',
  'Headache',
] as const;

export const AddStudentMenstrualScreen: React.FC<Props> = ({ navigation }) => {
  const draft = useClinicalStore((s) => s.wizardDraft);
  const updateWizardDraft = useClinicalStore((s) => s.updateWizardDraft);

  const toggleSymptom = (symptom: string) => {
    const exists = draft.menstrualSymptoms.includes(symptom);
    updateWizardDraft({
      menstrualSymptoms: exists
        ? draft.menstrualSymptoms.filter((s) => s !== symptom)
        : [...draft.menstrualSymptoms, symptom],
    });
  };

  return (
    <BerryHeaderLayout
      title="Add Student"
      subtitle="Step 2 of 4 • Menstrual health"
      onBack={() => navigation.goBack()}
      footer={
        <PrimaryButton
          testID="add-student-menstrual-next"
          label="Next: Health information"
          onPress={() => navigation.navigate('AddStudentHealth')}
        />
      }
    >
      <FormInput
        label="Last menstrual period date"
        value={draft.lastPeriodDate}
        onChangeText={(lastPeriodDate) => updateWizardDraft({ lastPeriodDate })}
        placeholder="12 / 11 / 2026"
      />
      <View style={styles.row}>
        <View style={styles.half}>
          <FormInput
            label="Cycle length (days)"
            value={draft.cycleLengthDays}
            onChangeText={(cycleLengthDays) =>
              updateWizardDraft({ cycleLengthDays })
            }
            placeholder="28"
            keyboardType="numeric"
          />
        </View>
        <View style={styles.half}>
          <FormInput
            label="Period duration (days)"
            value={draft.periodDurationDays}
            onChangeText={(periodDurationDays) =>
              updateWizardDraft({ periodDurationDays })
            }
            placeholder="5"
            keyboardType="numeric"
          />
        </View>
      </View>

      <ChipSelector
        label="Menstrual flow"
        options={FLOW_OPTIONS}
        selected={[draft.flow]}
        onToggle={(flow) => updateWizardDraft({ flow })}
      />

      <Pressable
        onPress={() =>
          updateWizardDraft({ irregularPeriods: !draft.irregularPeriods })
        }
        style={[
          styles.toggleRow,
          draft.irregularPeriods && styles.toggleRowActive,
        ]}
      >
        <Text style={styles.toggleLabel}>Irregular periods</Text>
        <Text style={styles.toggleValue}>
          {draft.irregularPeriods ? 'Yes' : 'No'}
        </Text>
      </Pressable>

      <ChipSelector
        label="Menstrual symptoms"
        options={MENSTRUAL_SYMPTOMS}
        selected={draft.menstrualSymptoms}
        onToggle={toggleSymptom}
      />
    </BerryHeaderLayout>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  half: {
    flex: 1,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  toggleRowActive: {
    backgroundColor: colors.surfaceTinted,
    borderColor: colors.primary,
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  toggleValue: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.primaryDark,
  },
});
