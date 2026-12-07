import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { colors, radii, spacing, touchTargets } from '../theme/tokens';

interface RadioRowProps {
  label: string;
  helperText?: string;
  selected: boolean;
  onPress: () => void;
  testID?: string;
}

/**
 * Centered/clean radio toggle row used in Student Pre-Info questions.
 */
export const RadioRow: React.FC<RadioRowProps> = ({
  label,
  helperText,
  selected,
  onPress,
  testID,
}) => {
  return (
    <View style={styles.wrapper}>
      <Pressable
        testID={testID}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        onPress={onPress}
        style={({ pressed }) => [
          styles.row,
          selected && styles.rowSelected,
          pressed && { opacity: 0.86 },
        ]}
      >
        <View
          style={[
            styles.circle,
            selected ? styles.circleSelected : styles.circleDefault,
          ]}
        >
          {selected ? (
            <Check size={14} color={colors.textOnPrimary} strokeWidth={3} />
          ) : null}
        </View>
        <Text style={[styles.label, selected && styles.labelSelected]}>
          {label}
        </Text>
      </Pressable>
      {helperText ? <Text style={styles.helper}>{helperText}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  row: {
    minHeight: touchTargets.minIconSize,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowSelected: {
    backgroundColor: colors.surfaceTinted,
    borderColor: colors.primary,
    borderWidth: 1.5,
  },
  circle: {
    width: 24,
    height: 24,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleDefault: {
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  circleSelected: {
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  labelSelected: {
    color: colors.primaryDark,
  },
  helper: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 300,
  },
});
