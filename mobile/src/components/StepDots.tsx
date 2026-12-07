import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radii } from '../theme/tokens';

interface StepDotsProps {
  total?: number;
  current: number; // 1-indexed
}

export const StepDots: React.FC<StepDotsProps> = ({ total = 3, current }) => {
  return (
    <View style={styles.row} accessibilityLabel={`Step ${current} of ${total}`}>
      {Array.from({ length: total }, (_, idx) => {
        const active = idx + 1 === current;
        return (
          <View
            key={idx}
            style={[styles.dot, active ? styles.dotActive : styles.dotInactive]}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: radii.pill,
  },
  dotActive: {
    backgroundColor: colors.primary,
    width: 10,
    height: 10,
  },
  dotInactive: {
    backgroundColor: colors.border,
  },
});
