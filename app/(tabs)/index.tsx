import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  Badge,
  Button,
  Card,
  Divider,
  EmptyState,
  ListRow,
  ProgressRing,
  Screen,
  SectionHeader,
  SegmentedControl,
  StatCard,
  Text,
} from '@/components/ui';
import { relativeDayLabel, toDateKey } from '@/domain/dates';
import { DEFAULT_PERIOD, PERIOD_OPTIONS, resolvePeriodRange, type PeriodKey } from '@/domain/period';
import { formatVolume } from '@/domain/volume';
import { useConsistencySummary } from '@/hooks/useConsistencySummary';
import { useActiveWorkout, useWorkoutHistory } from '@/hooks/useWorkoutData';
import { formatDuration } from '@/lib/number';
import { palette, spacing } from '@/theme';

export default function HomeScreen() {
  const [period, setPeriod] = useState<PeriodKey>(DEFAULT_PERIOD);
  const today = toDateKey(new Date());

  const periodOptions = useMemo(
    () => PERIOD_OPTIONS.filter((option) => option.days !== null).map(({ key, label }) => ({
      value: key,
      label,
    })),
    [],
  );

  const summary = useConsistencySummary(period);
  const { data: activeWorkout } = useActiveWorkout();

  const range = useMemo(() => resolvePeriodRange(period), [period]);
  const { data: recentWorkouts } = useWorkoutHistory(
    range === null ? { limit: 5 } : { from: toDateKey(range.from), to: toDateKey(range.to), limit: 5 },
  );

  const weekCompletion = summary.currentWeek?.completion ?? 0;

  return (
    <Screen>
      <View style={styles.header}>
        <Text color="tertiary" variant="label">
          AesthOfGods
        </Text>
        <Text variant="title1">Visão geral</Text>
      </View>

      {activeWorkout !== null && activeWorkout !== undefined && (
        <Card style={styles.activeCard} variant="elevated">
          <View style={styles.activeTop}>
            <Text variant="title3">{activeWorkout.name ?? 'Treino livre'}</Text>
            <Badge label="em andamento" tone="warning" />
          </View>
          <Button fullWidth haptic label="Continuar treino" onPress={() => router.push('/sessao/ativo')} />
        </Card>
      )}

      <SegmentedControl onChange={setPeriod} options={periodOptions} value={period} />

      <SectionHeader subtitle="Meta semanal de treinos" title="Semana atual" />
      <Card style={styles.weekCard} variant="elevated">
        <ProgressRing
          color={weekCompletion >= 1 ? palette.success : palette.primary}
          progress={weekCompletion}
          size={104}
          thickness={9}
        >
          <Text tabular variant="title3">
            {summary.currentWeek === null
              ? '—'
              : `${summary.currentWeek.trainedCount}/${summary.currentWeek.plannedCount}`}
          </Text>
        </ProgressRing>

        <View style={styles.weekText}>
          <Text variant="title3">
            {summary.currentWeek === null
              ? 'Sem dados ainda'
              : `${Math.round(weekCompletion * 100)}% da meta`}
          </Text>
          <Text color="secondary" variant="caption">
            {summary.daysSinceLast === null
              ? 'Registre seu primeiro treino para começar a acompanhar.'
              : summary.daysSinceLast === 0
                ? 'Você treinou hoje.'
                : `Último treino há ${summary.daysSinceLast} dia(s).`}
          </Text>
        </View>
      </Card>

      <SectionHeader title="Consistência" />
      <View style={styles.grid}>
        <StatCard
          hint="Dias planejados cumpridos"
          label="Sequência"
          value={summary.streak === null ? undefined : String(summary.streak)}
        />
        <StatCard
          hint="No período selecionado"
          label="Treinos"
          value={summary.workoutCount === null ? undefined : String(summary.workoutCount)}
        />
      </View>
      <View style={styles.grid}>
        <StatCard
          hint="Média no período"
          label="Frequência"
          unit="por semana"
          value={
            summary.weeklyFrequency === null
              ? undefined
              : summary.weeklyFrequency.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
          }
        />
        <StatCard
          hint="Carga × repetições"
          label="Volume"
          value={summary.totalVolumeKg === null ? undefined : formatVolume(summary.totalVolumeKg)}
        />
      </View>

      <SectionHeader
        action={
          summary.hasAnyWorkout ? (
            <Button label="Ver tudo" onPress={() => router.push('/historico')} size="sm" variant="ghost" />
          ) : undefined
        }
        title="Atividade recente"
      />
      {recentWorkouts === undefined || recentWorkouts.length === 0 ? (
        <EmptyState
          actionLabel="Começar agora"
          description="Quando você registrar treinos, os indicadores acima passam a ser calculados a partir deles."
          onAction={() => router.push('/treino')}
          title="Nenhum treino registrado"
        />
      ) : (
        <Card padding="none" style={styles.list}>
          {recentWorkouts.map((workout, index) => (
            <View key={workout.id}>
              {index > 0 && <Divider spacingY="none" />}
              <ListRow
                onPress={() => router.push({ pathname: '/sessao/[id]', params: { id: workout.id } })}
                showChevron
                subtitle={`${workout.setCount} séries · ${formatVolume(workout.totalVolumeKg)}`}
                title={workout.name ?? 'Treino livre'}
                value={`${relativeDayLabel(workout.date, today)} · ${formatDuration(workout.durationSeconds)}`}
              />
            </View>
          ))}
        </Card>
      )}

      <SectionHeader subtitle="Depende dos dados da Polar" title="Prontidão para treino" />
      <Card style={styles.readinessCard}>
        <Text variant="title3">Sem dados de recuperação</Text>
        <Text color="secondary" variant="caption">
          Conecte sua conta Polar para calcular prontidão a partir de sono, frequência cardíaca de repouso e carga
          recente. O indicador não é diagnóstico médico.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.xl,
  },
  activeCard: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  activeTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  weekCard: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.lg,
  },
  weekText: {
    flex: 1,
    gap: spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  list: {
    overflow: 'hidden',
  },
  readinessCard: {
    gap: spacing.xs,
  },
});
