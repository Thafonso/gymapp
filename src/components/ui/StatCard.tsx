import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme';

import { Card } from './Card';
import { Text } from './Text';

export interface StatCardProps {
  label: string;
  /** `undefined` quando ainda nao existe dado real — nunca inventar valor. */
  value: string | undefined;
  unit?: string;
  hint?: string;
  trend?: { direction: 'up' | 'down' | 'flat'; label: string };
}

const trendColor = {
  up: 'success',
  down: 'danger',
  flat: 'secondary',
} as const;

const trendGlyph = { up: '▲', down: '▼', flat: '–' } as const;

export function StatCard({ label, value, unit, hint, trend }: StatCardProps) {
  return (
    <Card padding="lg" style={styles.card}>
      <Text color="tertiary" variant="label">
        {label}
      </Text>

      <View style={styles.valueRow}>
        <Text tabular variant="metric">
          {value ?? '—'}
        </Text>
        {unit !== undefined && value !== undefined && (
          <Text color="secondary" variant="caption">
            {unit}
          </Text>
        )}
      </View>

      {trend !== undefined && value !== undefined ? (
        <Text color={trendColor[trend.direction]} variant="caption">
          {`${trendGlyph[trend.direction]} ${trend.label}`}
        </Text>
      ) : (
        hint !== undefined && (
          <Text color="tertiary" variant="caption">
            {hint}
          </Text>
        )
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    gap: spacing.sm,
    minWidth: 150,
  },
  valueRow: {
    alignItems: 'baseline',
    flexDirection: 'row',
    gap: spacing.xs,
  },
});
