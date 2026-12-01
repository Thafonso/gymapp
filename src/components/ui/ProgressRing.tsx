import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { palette } from '@/theme';

export interface ProgressRingProps {
  /** 0 a 1. Valores fora da faixa sao limitados. */
  progress: number;
  size?: number;
  thickness?: number;
  color?: string;
  trackColor?: string;
  children?: ReactNode;
}

export function ProgressRing({
  progress,
  size = 140,
  thickness = 12,
  color = palette.primary,
  trackColor = palette.borderStrong,
  children,
}: ProgressRingProps) {
  const clamped = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  const r = (size - thickness) / 2;
  const circumference = 2 * Math.PI * r;
  const center = size / 2;

  return (
    <View style={{ height: size, width: size }}>
      <Svg height={size} width={size}>
        <Circle cx={center} cy={center} fill="none" r={r} stroke={trackColor} strokeWidth={thickness} />
        <Circle
          cx={center}
          cy={center}
          fill="none"
          r={r}
          stroke={color}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - clamped)}
          strokeLinecap="round"
          strokeWidth={thickness}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>
      {children !== undefined && <View style={styles.center}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
});
