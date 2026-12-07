import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { colors, radii, spacing } from '../theme/tokens';

interface SelectionCardProps {
  title: string;
  subtitle: string;
  selected: boolean;
  onPress: () => void;
  leadingIcon?: React.ReactNode;
  testID?: string;
}

/**
 * Selectable radio option card used on Language Selection and Role Selection screens.
 */
export const SelectionCard: React.FC<SelectionCardProps> = ({
  title,
  subtitle,
  selected,
  onPress,
  leadingIcon,
  testID,
}) => {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        selected ? styles.cardSelected : styles.cardDefault,
        pressed && styles.cardPressed,
      ]}
    >
      {leadingIcon ? <View style={styles.iconBox}>{leadingIcon}</View> : null}

      <View style={styles.textColumn}>
        <Text style={[styles.title, selected && styles.titleSelected]}>
          {title}
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      <View
        style={[
          styles.radioOuter,
          selected ? styles.radioOuterSelected : styles.radioOuterDefault,
        ]}
      >
        {selected ? <Check size={14} color={colors.textOnPrimary} strokeWidth={3} /> : null}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    minHeight: 72,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  cardDefault: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardSelected: {
    backgroundColor: colors.surfaceTinted,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  cardPressed: {
    opacity: 0.9,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceBadge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textColumn: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  titleSelected: {
    color: colors.primaryDark,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterDefault: {
    borderWidth: 2,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  radioOuterSelected: {
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.primary,
  },
});
