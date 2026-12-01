import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { palette, radius, spacing } from '@/theme';

export interface BarChartBar {
  label: string;
  value: number;
  /** Cor propria, ex.: verde quando a meta da semana foi cumprida. */
  color?: string | undefined;
}

export interface BarChartProps {
  bars: readonly BarChartBar[];
  height?: number;
  /** Mostra o valor acima de cada barra. */
  showValues?: boolean;
  formatValue?: (value: number) => string;
}

/**
 * Barras simples em View, sem SVG: nao precisa medir largura e encaixa
 * melhor em telas estreitas.
 */
export function BarChart({
  bars,
  height = 96,
  showValues = true,
  formatValue = (value) => String(Math.round(value)),
}: BarChartProps) {
  const max = Math.max(1, ...bars.map((bar) => bar.value));

  return (
    <View style={styles.container}>
      <View style={[styles.row, { height }]}>
        {bars.map((bar, index) => (
          <View key={`${bar.label}-${index}`} style={styles.column}>
            <View
              style={[
                styles.bar,
                {
                  // Barra sempre visivel, mesmo valendo zero.
                  height: Math.max(3, (bar.value / max) * height),
                  backgroundColor: bar.color ?? palette.primary,
                },
              ]}
            />
          </View>
        ))}
      </View>

      {showValues && (
        <View style={styles.row}>
          {bars.map((bar, index) => (
            <View key={`value-${bar.label}-${index}`} style={styles.column}>
              <Text color="tertiary" tabular variant="caption">
                {bar.value === 0 ? '—' : formatValue(bar.value)}
              </Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.row}>
        {bars.map((bar, index) => (
          <View key={`label-${bar.label}-${index}`} style={styles.column}>
            <Text color="tertiary" numberOfLines={1} variant="caption">
              {bar.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  row: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  column: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
  },
  bar: {
    borderRadius: radius.sm,
    width: '100%',
  },
});
