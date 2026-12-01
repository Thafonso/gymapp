import { StyleSheet, View } from 'react-native';

import { palette, radius, spacing } from '@/theme';

import { Text } from './Text';

type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

export interface BadgeProps {
  label: string;
  tone?: Tone;
}

const tones: Record<Tone, { bg: string; fg: 'secondary' | 'primary' | 'success' | 'warning' | 'danger' }> = {
  neutral: { bg: palette.surfaceElevated, fg: 'secondary' },
  primary: { bg: palette.primarySoft, fg: 'primary' },
  success: { bg: palette.successSoft, fg: 'success' },
  warning: { bg: palette.warningSoft, fg: 'warning' },
  danger: { bg: palette.dangerSoft, fg: 'danger' },
};

export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  const { bg, fg } = tones[tone];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text color={fg} variant="label">
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
  },
});
