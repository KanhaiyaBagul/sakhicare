import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';
import { colors, radii, spacing, touchTargets } from '../theme/tokens';

interface StepperCardProps {
  value: number;
  unitLabel: string;
  min: number;
  max: number;
  onChange: (next: number) => void;
  decrementTestID?: string;
  incrementTestID?: string;
  valueTestID?: string;
}

/**
 * Tactile - / + numeric stepper card styled in SakhiCare berry & blush tokens.
 */
export const StepperCard: React.FC<StepperCardProps> = ({
  value,
  unitLabel,
  min,
  max,
  onChange,
  decrementTestID,
  incrementTestID,
  valueTestID,
}) => {
  const canDecrement = value > min;
  const canIncrement = value < max;

  return (
    <View style={styles.card}>
      <Pressable
        testID={decrementTestID}
        accessibilityRole="button"
        accessibilityLabel="Decrease"
        disabled={!canDecrement}
        onPress={() => canDecrement && onChange(value - 1)}
        style={({ pressed }) => [
          styles.circleBtn,
          !canDecrement && styles.circleBtnDisabled,
          pressed && canDecrement && styles.pressed,
        ]}
      >
        <Minus size={22} color={colors.textOnPrimary} strokeWidth={2.6} />
      </Pressable>

      <View style={styles.valueColumn}>
        <Text testID={valueTestID} style={styles.valueText}>
          {value}
        </Text>
        <Text style={styles.unitText}>{unitLabel}</Text>
      </View>

      <Pressable
        testID={incrementTestID}
        accessibilityRole="button"
        accessibilityLabel="Increase"
        disabled={!canIncrement}
        onPress={() => canIncrement && onChange(value + 1)}
        style={({ pressed }) => [
          styles.circleBtn,
          !canIncrement && styles.circleBtnDisabled,
          pressed && canIncrement && styles.pressed,
        ]}
      >
        <Plus size={22} color={colors.textOnPrimary} strokeWidth={2.6} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  circleBtn: {
    width: 54,
    height: 54,
    minWidth: touchTargets.minIconSize,
    minHeight: touchTargets.minIconSize,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleBtnDisabled: {
    opacity: 0.38,
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.96 }],
  },
  valueColumn: {
    alignItems: 'center',
    minWidth: 92,
  },
  valueText: {
    fontSize: 44,
    fontWeight: '800',
    color: colors.textPrimary,
    lineHeight: 50,
  },
  unitText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: 2,
  },
});
