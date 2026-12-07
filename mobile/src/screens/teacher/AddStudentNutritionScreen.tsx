import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CheckCircle2 } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types/navigation';
import { colors, radii, spacing } from '../../theme/tokens';
import { BerryHeaderLayout } from '../../components/BerryHeaderLayout';
import { ChipSelector } from '../../components/ChipSelector';
import { FormInput } from '../../components/FormInput';
import { PrimaryButton } from '../../components/PrimaryButton';
import {
  type DietaryHabit,
  type IronIntake,
  useClinicalStore,
} from '../../store/useClinicalStore';

type Props = NativeStackScreenProps<RootStackParamList, 'AddStudentNutrition'>;

const DIET_OPTIONS: readonly DietaryHabit[] = ['Vegetarian', 'Mixed', 'Vegan'];
const IRON_OPTIONS: readonly IronIntake[] = ['Rarely', 'Weekly', 'Daily'];

export const AddStudentNutritionScreen: React.FC<Props> = ({ navigation }) => {
  const draft = useClinicalStore((s) => s.wizardDraft);
  const updateWizardDraft = useClinicalStore((s) => s.updateWizardDraft);
  const saveWizardStudent = useClinicalStore((s) => s.saveWizardStudent);

  const handleSave = () => {
    const saved = saveWizardStudent();
    navigation.replace('StudentHealthRecord', { studentId: saved.id });
  };

  return (
    <BerryHeaderLayout
      title="Add Student"
      subtitle="Step 4 of 4 • Nutrition & lifestyle"
      onBack={() => navigation.goBack()}
      footer={
        <PrimaryButton
          testID="add-student-save-btn"
          label="Save to this device"
          onPress={handleSave}
        />
      }
    >
      <ChipSelector
        label="Dietary habit"
        options={DIET_OPTIONS}
        selected={[draft.dietaryHabit]}
        onToggle={(dietaryHabit) => updateWizardDraft({ dietaryHabit })}
      />

      <ChipSelector
        label="Iron-rich food intake"
        options={IRON_OPTIONS}
        selected={[draft.ironIntake]}
        onToggle={(ironIntake) => updateWizardDraft({ ironIntake })}
      />

      <FormInput
        label="Nutritional patterns"
        value={draft.nutritionalPatterns}
        onChangeText={(nutritionalPatterns) =>
          updateWizardDraft({ nutritionalPatterns })
        }
        placeholder="Skips breakfast"
      />

      <FormInput
        label="Lifestyle notes"
        value={draft.lifestyleNotes}
        onChangeText={(lifestyleNotes) => updateWizardDraft({ lifestyleNotes })}
        placeholder="Optional notes"
      />

      <View style={styles.validationCard}>
        <CheckCircle2 size={18} color={colors.success} />
        <View style={styles.flex}>
          <Text style={styles.valTitle}>Validation</Text>
          <Text style={styles.valText}>
            Mandatory fields, dates, numbers and consistency are checked before
            saving.
          </Text>
        </View>
      </View>
    </BerryHeaderLayout>
  );
};

const styles = StyleSheet.create({
  validationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm + 2,
    backgroundColor: colors.successBg,
    borderWidth: 1,
    borderColor: '#B9E0C8',
    borderRadius: radii.md,
    padding: spacing.md + 2,
  },
  flex: {
    flex: 1,
    gap: 2,
  },
  valTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.success,
  },
  valText: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textPrimary,
  },
});
