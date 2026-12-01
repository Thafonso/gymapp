import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { muscleHighlight, radius, spacing } from '@/theme';

export interface MuscleMapLegendProps {
  primaryCount?: number | undefined;
  secondaryCount?: number | undefined;
}

/** Legenda visual do mapa (CLAUDE.md 3.5). */
export function MuscleMapLegend({ primaryCount, secondaryCount }: MuscleMapLegendProps) {
  return (
    <View style={styles.row}>
      <LegendItem
        color={muscleHighlight.primary}
        count={primaryCount}
        label="Principal"
      />
      <LegendItem
        color={muscleHighlight.secondary}
        count={secondaryCount}
        label="Secundário"
      />
      <LegendItem color={muscleHighlight.idle} label="Não trabalhado" />
    </View>
  );
}

function LegendItem({
  color,
  label,
  count,
}: {
  color: string;
  label: string;
  count?: number | undefined;
}) {
  return (
    <View style={styles.item}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <Text color="secondary" variant="caption">
        {count === undefined ? label : `${label} (${count})`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    justifyContent: 'center',
  },
  item: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  swatch: {
    borderRadius: radius.sm,
    height: 12,
    width: 12,
  },
});
