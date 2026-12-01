import { Platform, type TextStyle } from 'react-native';

/**
 * Tipografia moderna, proxima de Apple Fitness / WHOOP.
 * Usa a fonte do sistema (SF Pro no iOS) para evitar dependencias extras.
 */
const systemFont = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'System',
});

const systemFontMedium = Platform.select({
  ios: 'System',
  android: 'sans-serif-medium',
  default: 'System',
});

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  heavy: '800',
} as const satisfies Record<string, TextStyle['fontWeight']>;

export const typography = {
  /** Numeros grandes de metricas (volume total, streak). */
  display: {
    fontFamily: systemFontMedium,
    fontSize: 40,
    lineHeight: 44,
    fontWeight: fontWeight.bold,
    letterSpacing: -1.2,
  },
  /** Valor principal de um card de metrica. */
  metric: {
    fontFamily: systemFontMedium,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: fontWeight.semibold,
    letterSpacing: -0.6,
  },
  title1: {
    fontFamily: systemFontMedium,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: fontWeight.bold,
    letterSpacing: -0.4,
  },
  title2: {
    fontFamily: systemFontMedium,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: fontWeight.semibold,
    letterSpacing: -0.2,
  },
  title3: {
    fontFamily: systemFontMedium,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: fontWeight.semibold,
  },
  body: {
    fontFamily: systemFont,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: fontWeight.regular,
  },
  bodyMedium: {
    fontFamily: systemFontMedium,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: fontWeight.medium,
  },
  caption: {
    fontFamily: systemFont,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: fontWeight.regular,
  },
  /** Rotulos de secao e eixos de grafico. */
  label: {
    fontFamily: systemFontMedium,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: fontWeight.semibold,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
