import { muscleHighlight, palette, readinessColors } from './colors';
import { elevation } from './elevation';
import { duration, easing, spring } from './motion';
import { hitSlop, minTouchSize, radius, spacing } from './spacing';
import { fontWeight, typography } from './typography';

export const theme = {
  colors: palette,
  muscleHighlight,
  readinessColors,
  spacing,
  radius,
  typography,
  fontWeight,
  elevation,
  motion: { duration, easing, spring },
  hitSlop,
  minTouchSize,
} as const;

export type Theme = typeof theme;

export { palette, muscleHighlight, readinessColors } from './colors';
export { spacing, radius, hitSlop, minTouchSize } from './spacing';
export { typography, fontWeight } from './typography';
export type { TypographyVariant } from './typography';
export type { Spacing, Radius } from './spacing';
export { elevation } from './elevation';
export { duration, easing, spring } from './motion';
