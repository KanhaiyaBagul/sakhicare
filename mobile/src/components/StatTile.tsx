import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radii, spacing } from '../theme/tokens';

interface StatTileProps {
  value: string | number;
  label: string;
  tone?: 'default' | 'low' | 'medium' | 'high' | 'berry';
  onPress?: () => void;
}

export const StatTile: React.FC<StatTileProps> = ({
  value,
  label,
  tone = 'default',
  onPress,
}) => {
  const toneColors = {
    default: { bg: colors.surface, border: colors.border, val: colors.textPrimary },
    low: { bg: colors.successBg, border: '#B9E0C8', val: colors.success },
    medium: { bg: colors.warningBg, border: '#F2D79B', val: colors.warning },
    high: { bg: colors.dangerBg, border: '#F3C2BF', val: colors.danger },
    berry: { bg: colors.surfaceTinted, border: colors.borderStrong, val: colors.primaryDark },
  }[tone];

  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        { backgroundColor: toneColors.bg, borderColor: toneColors.border },
        pressed && onPress && { opacity: 0.85 },
      ]}
    >
      <Text style={[styles.value, { color: toneColors.val }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minWidth: '30%',
    borderRadius: radii.lg,
    borderWidth: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    gap: 2,
  },
  value: {
    fontSize: 22,
    fontWeight: '800',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
});
