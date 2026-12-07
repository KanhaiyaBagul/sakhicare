import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { colors, radii } from '../theme/tokens';
import { LOGO_WORDMARK_GROUPS } from './sakhiLogoPaths';

export type SakhiLogoVariant = 'mark' | 'badge' | 'full';

interface SakhiLogoProps {
  variant?: SakhiLogoVariant;
  size?: number;
}

const LotusArtwork: React.FC = () => (
  <G>
    {/* 6 alternating petals matching Logo.svg geometry around (720, 585) */}
    <Ellipse
      cx={720}
      cy={490.5}
      rx={53.55}
      ry={81.9}
      fill="#c23b73"
      fillOpacity={0.92}
    />
    <Ellipse
      cx={801.8}
      cy={537.75}
      rx={53.55}
      ry={81.9}
      transform="rotate(60 801.8 537.75)"
      fill="#e58ab0"
      fillOpacity={0.92}
    />
    <Ellipse
      cx={801.8}
      cy={632.25}
      rx={53.55}
      ry={81.9}
      transform="rotate(120 801.8 632.25)"
      fill="#c23b73"
      fillOpacity={0.92}
    />
    <Ellipse
      cx={720}
      cy={679.5}
      rx={53.55}
      ry={81.9}
      fill="#e58ab0"
      fillOpacity={0.92}
    />
    <Ellipse
      cx={638.2}
      cy={632.25}
      rx={53.55}
      ry={81.9}
      transform="rotate(-120 638.2 632.25)"
      fill="#c23b73"
      fillOpacity={0.92}
    />
    <Ellipse
      cx={638.2}
      cy={537.75}
      rx={53.55}
      ry={81.9}
      transform="rotate(-60 638.2 537.75)"
      fill="#e58ab0"
      fillOpacity={0.92}
    />

    {/* Inner white lotus bud & center dot */}
    <Circle cx={720} cy={601.07} r={58.59} fill="#fff8fb" />
    <Rect
      x={687}
      y={527.43}
      width={66}
      height={66}
      rx={4}
      transform="rotate(45 720 560.43)"
      fill="#fff8fb"
    />
    <Circle cx={720} cy={609.57} r={29.3} fill="#8e2c66" />
  </G>
);

/**
 * Renders the official SakhiCare Logo.svg across the app:
 * - "mark": lotus flower emblem only
 * - "badge": lotus emblem inside a soft #FFF0F6 circular badge
 * - "full": complete Logo.svg lockup (lotus + सखी केयर + SAKHICARE + subtitle)
 */
export const SakhiLogo: React.FC<SakhiLogoProps> = ({
  variant = 'badge',
  size = 96,
}) => {
  if (variant === 'mark') {
    return (
      <View style={[styles.markWrap, { width: size, height: size }]}>
        <Svg width={size} height={size} viewBox="535 400 370 370">
          <LotusArtwork />
        </Svg>
      </View>
    );
  }

  if (variant === 'full') {
    const width = size;
    const height = Math.round(size * (672 / 580));
    return (
      <View
        style={[
          styles.fullContainer,
          {
            width: width + 24,
            height: height + 24,
            borderRadius: radii.xl + 8,
          },
        ]}
      >
        <Svg width={width} height={height} viewBox="430 398 580 672">
          <LotusArtwork />
          {LOGO_WORDMARK_GROUPS.map((group, idx) => (
            <G
              key={idx}
              fill={group.fill}
              transform={`translate(${group.translate})`}
            >
              {group.paths.map((d, pIdx) => (
                <Path key={pIdx} d={d} />
              ))}
            </G>
          ))}
        </Svg>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.outerRing,
        {
          width: size + 14,
          height: size + 14,
          borderRadius: (size + 14) / 2,
        },
      ]}
    >
      <View
        style={[
          styles.circle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
        ]}
      >
        <Svg
          width={Math.round(size * 0.78)}
          height={Math.round(size * 0.78)}
          viewBox="535 400 370 370"
        >
          <LotusArtwork />
        </Svg>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  markWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerRing: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 240, 246, 0.25)',
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF0F6',
    borderWidth: 1.5,
    borderColor: colors.border,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 4,
  },
  fullContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF0F6',
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: 12,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 4,
  },
});
