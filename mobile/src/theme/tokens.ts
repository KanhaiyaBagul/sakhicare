/**
 * SakhiCare Design Tokens — aligned with Screens (1).pdf visual specification.
 */
export const colors = {
  // Primary Berry / Maroon palette
  primary: '#B02967',
  primaryDark: '#8A2946',
  primaryDeep: '#8E2B66',
  primaryLight: '#C23B73',
  primarySoft: '#D56099',
  primaryMuted: '#E48AB0',

  // Surfaces & Backgrounds
  background: '#FFF7FA',
  surface: '#FFFFFF',
  surfaceTinted: '#FEF1F5',
  surfaceBlush: '#FBEDF2',
  surfaceBadge: '#FDE6EF',
  surfacePinkPill: '#FFE3ED',

  // Borders
  border: '#F0CFDB',
  borderStrong: '#E48AB0',
  borderFocus: '#B02967',

  // Text
  textPrimary: '#2E1724',
  textHeading: '#3A1C2B',
  textSecondary: '#795967',
  textMuted: '#999195',
  textOnPrimary: '#FFFFFF',
  textOnPrimaryMuted: '#FFE3ED',

  // Semantic / Risk status badges
  success: '#2E7D4E',
  successBg: '#EAF6EF',
  warning: '#B16A00',
  warningBg: '#FFF4D8',
  danger: '#B3251D',
  dangerBg: '#FAE8E7',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const touchTargets = {
  minHeight: 52,
  minIconSize: 48,
} as const;
