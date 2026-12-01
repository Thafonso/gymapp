import { StyleSheet, Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { palette, typography, type TypographyVariant } from '@/theme';

type TextColor = 'default' | 'secondary' | 'tertiary' | 'primary' | 'success' | 'warning' | 'danger' | 'onPrimary';

const colorMap: Record<TextColor, string> = {
  default: palette.text,
  secondary: palette.textSecondary,
  tertiary: palette.textTertiary,
  primary: palette.primary,
  success: palette.success,
  warning: palette.warning,
  danger: palette.danger,
  onPrimary: palette.textOnPrimary,
};

export interface TextProps extends RNTextProps {
  variant?: TypographyVariant;
  color?: TextColor;
  /** Numeros tabulares — mantem cargas e repeticoes alinhadas em listas. */
  tabular?: boolean;
}

/**
 * Unico ponto de entrada para texto no app: garante tipografia e cor
 * vindas do design system em vez de valores soltos.
 */
export function Text({ variant = 'body', color = 'default', tabular = false, style, ...rest }: TextProps) {
  return (
    <RNText
      {...rest}
      style={[
        typography[variant],
        { color: colorMap[color] },
        tabular && styles.tabular,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
