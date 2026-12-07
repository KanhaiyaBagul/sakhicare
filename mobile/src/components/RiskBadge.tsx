import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { RiskLevel } from '../types/navigation';
import { colors, radii, spacing } from '../theme/tokens';

interface RiskBadgeProps {
  level: RiskLevel;
  suffix?: string;
}

const RISK_STYLES: Record<
  RiskLevel,
  { bg: string; fg: string; border: string }
> = {
  Low: {
    bg: colors.successBg,
    fg: colors.success,
    border: '#B9E0C8',
  },
  Medium: {
    bg: colors.warningBg,
    fg: colors.warning,
    border: '#F2D79B',
  },
  High: {
    bg: colors.dangerBg,
    fg: colors.danger,
    border: '#F3C2BF',
  },
};

export const RiskBadge: React.FC<RiskBadgeProps> = ({ level, suffix = '' }) => {
  const palette = RISK_STYLES[level];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.border },
      ]}
    >
      <Text style={[styles.text, { color: palette.fg }]}>
        {level}
        {suffix}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 4,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
  },
});
