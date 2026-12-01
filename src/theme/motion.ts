import { Easing } from 'react-native-reanimated';

/** Animacoes discretas (CLAUDE.md secao 5). */
export const duration = {
  instant: 120,
  fast: 180,
  normal: 260,
  slow: 420,
  deliberate: 650,
} as const;

export const easing = {
  standard: Easing.bezier(0.25, 0.1, 0.25, 1),
  decelerate: Easing.out(Easing.cubic),
  accelerate: Easing.in(Easing.cubic),
} as const;

export const spring = {
  gentle: { damping: 18, stiffness: 140, mass: 1 },
  snappy: { damping: 14, stiffness: 220, mass: 0.9 },
} as const;
