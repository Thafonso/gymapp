import { StyleSheet, View, type ViewProps } from 'react-native';

import { elevation, palette, radius, spacing } from '@/theme';

export interface CardProps extends ViewProps {
  /** `elevated` para destacar o card principal de uma tela. */
  variant?: 'default' | 'elevated' | 'outlined' | 'sunken';
  padding?: keyof typeof spacing;
}

export function Card({ variant = 'default', padding = 'lg', style, ...rest }: CardProps) {
  return (
    <View
      {...rest}
      style={[
        styles.base,
        { padding: spacing[padding] },
        variant === 'default' && styles.default,
        variant === 'elevated' && styles.elevated,
        variant === 'outlined' && styles.outlined,
        variant === 'sunken' && styles.sunken,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.border,
  },
  default: {
    backgroundColor: palette.surface,
  },
  elevated: {
    backgroundColor: palette.surfaceElevated,
    borderColor: palette.borderStrong,
    ...elevation.card,
  },
  outlined: {
    backgroundColor: palette.transparent,
    borderColor: palette.borderStrong,
  },
  sunken: {
    backgroundColor: palette.surfaceSunken,
  },
});
