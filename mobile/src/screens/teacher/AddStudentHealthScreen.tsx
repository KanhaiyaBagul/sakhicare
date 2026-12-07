import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Info } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types/navigation';
import { colors, radii, spacing } from '../../theme/tokens';
import { BerryHeaderLayout } from '../../components/BerryHeaderLayout';
import { ChipSelector } from '../../components/ChipSelector';
import { FormInput } from '../../components/FormInput';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useClinicalStore } from '../../store/useClinicalStore';

type Props = NativeStackScreenProps<RootStackParamList, 'AddStudentHealth'>;

const REPORTED_SYMPTOMS = [
  'Fatigue',
  'Weakness',
  'Dizziness',
  'Pale skin',
  'Headache',
  'Breathlessness',
] as const;

export const AddStudentHealthScreen: React.FC<Props> = ({ navigation }) => {
  const draft = useClinicalStore((s) => s.wizardDraft);
  const updateWizardDraft = useClinicalStore((s) => s.updateWizardDraft);

  const toggleSymptom = (symptom: string) => {
    const exists = draft.reportedSymptoms.includes(symptom);
    updateWizardDraft({
      reportedSymptoms: exists
        ? draft.reportedSymptoms.filter((s) => s !== symptom)
        : [...draft.reportedSymptoms, symptom],
    });
  };

  return (
    <BerryHeaderLayout
      title="Add Student"
      subtitle="Step 3 of 4 • Health information"
      onBack={() => navigation.goBack()}
      footer={
        <PrimaryButton
          testID="add-student-health-next"
          label="Next: Nutrition"
          onPress={() => navigation.navigate('AddStudentNutrition')}
        />
      }
    >
      <ChipSelector
        label="Reported symptoms"
        options={REPORTED_SYMPTOMS}
        selected={draft.reportedSymptoms}
        onToggle={toggleSymptom}
      />

      <FormInput
        label="Previous medical history"
        value={draft.medicalHistory}
        onChangeText={(medicalHistory) => updateWizardDraft({ medicalHistory })}
        placeholder="None reported"
      />

      <FormInput
        testID="wizard-hb-input"
        label="Hemoglobin (g/dL), optional"
        value={draft.hemoglobin}
        onChangeText={(hemoglobin) => updateWizardDraft({ hemoglobin })}
        placeholder="Leave blank if unavailable"
        keyboardType="decimal-pad"
      />

      <View style={styles.noteBox}>
        <Info size={16} color={colors.primaryDark} />
        <Text style={styles.noteText}>
          If Hb is not available, leave it blank. No value is estimated.
        </Text>
      </View>
    </BerryHeaderLayout>
  );
};

const styles = StyleSheet.create({
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm + 2,
    backgroundColor: colors.surfaceTinted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
});
