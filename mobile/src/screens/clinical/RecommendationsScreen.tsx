import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types/navigation';
import { colors, radii, spacing } from '../../theme/tokens';
import { BerryHeaderLayout } from '../../components/BerryHeaderLayout';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useClinicalStore } from '../../store/useClinicalStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Recommendations'>;

const RECOMMENDATION_CARDS = [
  {
    title: 'Medical guidance',
    body: 'Visit the nearest PHC or hospital for an Hb test.',
  },
  {
    title: 'Iron-rich foods',
    body: 'Leafy greens, jaggery, lentils, beans, dates.',
  },
  {
    title: 'Vitamin C pairing',
    body: 'Add lemon or amla to meals to help absorption.',
  },
  {
    title: 'Menstrual hygiene',
    body: 'Change pads every 4 to 6 hours.',
  },
  {
    title: 'Lifestyle',
    body: 'Regular meals, sleep and gentle activity.',
  },
] as const;

export const RecommendationsScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const addFollowUpForStudent = useClinicalStore(
    (s) => s.addFollowUpForStudent,
  );
  const riskLevel = route.params?.riskLevel ?? 'High';
  const studentId = route.params?.studentId;

  const handleAddFollowUp = () => {
    if (studentId) {
      addFollowUpForStudent(studentId);
    }
    navigation.navigate('FollowUpManagement');
  };

  return (
    <BerryHeaderLayout
      title="Recommendations"
      subtitle={`Based on risk level ${riskLevel}`}
      onBack={() => navigation.goBack()}
      footer={
        studentId ? (
          <PrimaryButton
            testID="recommendations-add-followup-btn"
            label="Add to follow-up"
            onPress={handleAddFollowUp}
          />
        ) : undefined
      }
    >
      {RECOMMENDATION_CARDS.map((card) => (
        <View key={card.title} style={styles.card}>
          <Text style={styles.cardTitle}>{card.title}</Text>
          <Text style={styles.cardBody}>{card.body}</Text>
        </View>
      ))}
    </BerryHeaderLayout>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md + 2,
    gap: 4,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  cardBody: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
  },
});
