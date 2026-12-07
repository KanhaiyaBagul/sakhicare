import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from '../theme/tokens';

interface ChipSelectorProps<T extends string> {
  label?: string;
  options: readonly T[];
  selected: T[];
  onToggle: (option: T) => void;
  testIDPrefix?: string;
}

/**
 * Reusable single or multi-select pill chip row.
 */
export function ChipSelector<T extends string>({
  label,
  options,
  selected,
  onToggle,
  testIDPrefix,
}: ChipSelectorProps<T>) {
  return (
    <View style={styles.group}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.row}>
        {options.map((opt) => {
          const isSelected = selected.includes(opt);
          return (
            <Pressable
              key={opt}
              testID={testIDPrefix ? `${testIDPrefix}-${opt}` : undefined}
              onPress={() => onToggle(opt)}
              style={({ pressed }) => [
                styles.chip,
                isSelected ? styles.chipActive : styles.chipDefault,
                pressed && { opacity: 0.82 },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  isSelected ? styles.chipTextActive : styles.chipTextDefault,
                ]}
              >
                {opt}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: spacing.sm,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textHeading,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.sm + 1,
    borderRadius: radii.pill,
    borderWidth: 1.5,
  },
  chipDefault: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  chipTextDefault: {
    color: colors.textPrimary,
  },
  chipTextActive: {
    color: colors.textOnPrimary,
  },
});
