import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { EmptyState, Screen, SectionHeader, SegmentedControl, StatCard, Text } from '@/components/ui';
import { DEFAULT_PERIOD, PERIOD_OPTIONS, type PeriodKey } from '@/domain/period';
import { spacing } from '@/theme';

/** Progressao de carga e graficos (CLAUDE.md 3.4). */
export default function EvolucaoScreen() {
  const [period, setPeriod] = useState<PeriodKey>(DEFAULT_PERIOD);
  const periodOptions = useMemo(() => PERIOD_OPTIONS.map(({ key, label }) => ({ value: key, label })), []);

  return (
    <Screen>
      <View style={styles.header}>
        <Text color="tertiary" variant="label">
          Evolução
        </Text>
        <Text variant="title1">Progressão de carga</Text>
      </View>

      <SegmentedControl onChange={setPeriod} options={periodOptions} value={period} />

      <SectionHeader title="Resumo do período" />
      <View style={styles.grid}>
        <StatCard hint="Soma de carga × reps" label="Volume acumulado" value={undefined} />
        <StatCard hint="Variação de carga" label="Evolução" value={undefined} />
      </View>
      <View style={styles.grid}>
        <StatCard hint="Melhor marca registrada" label="Recordes" value={undefined} />
        <StatCard hint="Fórmula de Epley" label="1RM estimado" value={undefined} />
      </View>

      <SectionHeader title="Por exercício" />
      <EmptyState
        description="Os gráficos por exercício comparam carga, repetições e volume ao longo do tempo. Aumento de carga sozinho não é tratado como evolução."
        title="Sem histórico suficiente"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.xl,
  },
  grid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
});
