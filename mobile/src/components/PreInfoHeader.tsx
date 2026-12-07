import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { colors, radii, touchTargets } from '../theme/tokens';
import { StepDots } from './StepDots';
import { SakhiLogo } from './SakhiLogo';

interface PreInfoHeaderProps {
  step: number;
  onBack: () => void;
}

/**
 * Shared top navigation bar for Student Pre-Info steps (Back + StepDots + SakhiLogo mark).
 */
export const PreInfoHeader: React.FC<PreInfoHeaderProps> = ({ step, onBack }) => {
  const { t } = useTranslation();

  return (
    <View style={styles.topHeader}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('common.back')}
        onPress={onBack}
        style={styles.backBtn}
      >
        <ArrowLeft size={20} color={colors.textPrimary} />
      </Pressable>

      <StepDots current={step} />

      <View style={styles.brandCircle}>
        <SakhiLogo variant="mark" size={22} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: touchTargets.minIconSize,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceTinted,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandCircle: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: '#FFF0F6',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
