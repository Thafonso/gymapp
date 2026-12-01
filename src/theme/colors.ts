/**
 * Paleta AesthOfGods — dark mode como tema principal.
 * Definida em CLAUDE.md secao 5. Nao usar cores literais em componentes:
 * sempre consumir via `theme.colors`.
 */
export const palette = {
  // Base
  background: '#0B0D12',
  surface: '#151922',
  surfaceElevated: '#1C212D',
  surfaceSunken: '#0F131A',
  border: '#232936',
  borderStrong: '#2E3646',

  // Marca
  primary: '#8B7CFF',
  primaryMuted: '#6A5DD1',
  primarySoft: 'rgba(139, 124, 255, 0.14)',

  // Semanticas
  success: '#39D98A',
  successSoft: 'rgba(57, 217, 138, 0.14)',
  warning: '#FFB84D',
  warningSoft: 'rgba(255, 184, 77, 0.14)',
  danger: '#FF6262',
  dangerSoft: 'rgba(255, 98, 98, 0.14)',

  // Texto
  text: '#F5F6FA',
  textSecondary: '#9299A8',
  textTertiary: '#6B7384',
  textOnPrimary: '#0B0D12',

  // Utilitarias
  overlay: 'rgba(11, 13, 18, 0.72)',
  transparent: 'transparent',
} as const;

/**
 * Cores do mapa muscular (Fase 4). O corpo e os musculos compartilham o
 * mesmo preenchimento: o que separa um do outro e o traco, como numa
 * prancha de anatomia.
 */
export const muscleHighlight = {
  primary: palette.primary,
  primaryStroke: '#A99BFF',
  secondary: '#59509C',
  secondaryStroke: '#7B6FD0',
  /** Preenchimento do corpo e de musculo nao trabalhado. */
  idle: '#2A3242',
  /** Traco que separa um musculo do outro. */
  stroke: '#515C70',
  /** Contorno externo da silhueta. */
  outline: '#3E4859',
} as const;

/** Classificacao de prontidao (CLAUDE.md 4.1). */
export const readinessColors = {
  favorable: palette.success,
  moderate: palette.warning,
  attention: palette.danger,
  unknown: palette.textTertiary,
} as const;

export type PaletteColor = keyof typeof palette;
