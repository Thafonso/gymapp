import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  Card,
  EmptyState,
  ProgressRing,
  Screen,
  SectionHeader,
  SegmentedControl,
  StatCard,
  Text,
} from '@/components/ui';
import { DEFAULT_PERIOD, PERIOD_OPTIONS, type PeriodKey } from '@/domain/period';
import { palette, spacing } from '@/theme';

/**
 * Dashboard (CLAUDE.md 3.1). Fase 1 entrega o layout e o filtro de periodo.
 * Os indicadores ficam vazios de proposito: nenhum numero e exibido antes de
 * existir treino registrado.
 */
export default function HomeScreen() {
  const [period, setPeriod] = useState<PeriodKey>(DEFAULT_PERIOD);

  const periodOptions = useMemo(
    () => PERIOD_OPTIONS.map(({ key, label }) => ({ value: key, label })),
    [],
  );

  return (
    <Screen>
      <View style={styles.header}>
        <Text color="tertiary" variant="label">
          AesthOfGods
        </Text>
        <Text variant="title1">Visão geral</Text>
      </View>

      <SegmentedControl onChange={setPeriod} options={periodOptions} value={period} />

      <SectionHeader subtitle="Depende dos dados da Polar" title="Prontidão para treino" />
      <Card style={styles.readinessCard} variant="elevated">
        <ProgressRing color={palette.textTertiary} progress={0} size={116} thickness={10}>
          <Text color="tertiary" variant="title2">
            —
          </Text>
        </ProgressRing>
        <View style={styles.readinessText}>
          <Text variant="title3">Sem dados de recuperação</Text>
          <Text color="secondary" variant="caption">
            Conecte sua conta Polar para calcular prontidão a partir de sono, frequência cardíaca de repouso e carga
            recente. O indicador não é diagnóstico médico.
          </Text>
        </View>
      </Card>

      <SectionHeader title="Consistência" />
      <View style={styles.grid}>
        <StatCard hint="Dias de treino seguidos" label="Sequência" value={undefined} />
        <StatCard hint="No período selecionado" label="Treinos" value={undefined} />
      </View>
      <View style={styles.grid}>
        <StatCard hint="Treinos por semana" label="Frequência" value={undefined} />
        <StatCard hint="Carga × repetições" label="Volume" value={undefined} />
      </View>

      <SectionHeader title="Atividade recente" />
      <EmptyState
        description="Quando você registrar treinos, o histórico, os gráficos e os indicadores acima passam a ser calculados a partir deles."
        title="Nenhum treino registrado"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.xl,
  },
  readinessCard: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.lg,
  },
  readinessText: {
    flex: 1,
    gap: spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
});
