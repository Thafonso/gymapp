import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BarChart } from '@/components/charts';
import {
  Badge,
  Button,
  Card,
  Divider,
  EmptyState,
  ListRow,
  Screen,
  SectionHeader,
  SegmentedControl,
  StatCard,
  Text,
} from '@/components/ui';
import { summarizeRecentWeeks } from '@/domain/consistency';
import { relativeDayLabel, toDateKey } from '@/domain/dates';
import { DEFAULT_PERIOD, PERIOD_OPTIONS, resolvePeriodRange, type PeriodKey } from '@/domain/period';
import { formatVolume } from '@/domain/volume';
import { usePreferences } from '@/hooks/usePreferences';
import { useTrainedExercises } from '@/hooks/useProgressionData';
import { useTrainedDates, useWorkoutHistory } from '@/hooks/useWorkoutData';
import { palette, spacing } from '@/theme';

export default function EvolucaoScreen() {
  const [period, setPeriod] = useState<PeriodKey>(DEFAULT_PERIOD);
  const today = toDateKey(new Date());
  const { preferences } = usePreferences();

  const periodOptions = useMemo(
    () => PERIOD_OPTIONS.filter((option) => option.days !== null).map(({ key, label }) => ({
      value: key,
      label,
    })),
    [],
  );

  const range = useMemo(() => resolvePeriodRange(period), [period]);
  const filter = useMemo(
    () => (range === null ? {} : { from: toDateKey(range.from), to: toDateKey(range.to) }),
    [range],
  );

  const { data: workouts } = useWorkoutHistory(filter);
  const { data: allDates } = useTrainedDates();
  const { data: exercises } = useTrainedExercises(filter);

  const totals = useMemo(() => {
    const list = workouts ?? [];
    return {
      count: list.length,
      volume: list.reduce((sum, workout) => sum + workout.totalVolumeKg, 0),
      sets: list.reduce((sum, workout) => sum + workout.setCount, 0),
    };
  }, [workouts]);

  const weeks = useMemo(
    () => summarizeRecentWeeks(allDates ?? [], preferences.plannedWeekdays, today, 8, preferences.weeklyGoal),
    [allDates, preferences, today],
  );

  const hasData = (allDates ?? []).length > 0;

  const weekBars = weeks.map((week) => ({
    label: relativeDayLabel(week.weekStart, today).slice(0, 5),
    value: week.trainedCount,
    color: week.completion >= 1 ? palette.success : palette.primary,
  }));

  return (
    <Screen>
      <View style={styles.header}>
        <Text color="tertiary" variant="label">
          Evolução
        </Text>
        <Text variant="title1">Progressão</Text>
      </View>

      <SegmentedControl onChange={setPeriod} options={periodOptions} value={period} />

      <SectionHeader title="Resumo do período" />
      <View style={styles.grid}>
        <StatCard hint="Concluídos" label="Treinos" value={hasData ? String(totals.count) : undefined} />
        <StatCard
          hint="Work e top"
          label="Séries"
          value={hasData ? String(totals.sets) : undefined}
        />
      </View>
      <View style={styles.grid}>
        <StatCard
          hint="Carga × repetições"
          label="Volume"
          value={hasData ? formatVolume(totals.volume) : undefined}
        />
        <StatCard
          hint="Média por treino"
          label="Volume médio"
          value={totals.count > 0 ? formatVolume(totals.volume / totals.count) : undefined}
        />
      </View>

      <SectionHeader subtitle="Treinos por semana" title="Últimas 8 semanas" />
      {hasData ? (
        <Card style={styles.chartCard}>
          <BarChart bars={weekBars} />
          <Text color="tertiary" variant="caption">
            Verde indica semana em que a meta foi cumprida.
          </Text>
        </Card>
      ) : (
        <EmptyState
          description="Registre treinos para ver a evolução semanal."
          title="Sem histórico ainda"
        />
      )}

      <SectionHeader
        subtitle="Toque para ver a progressão"
        title="Exercícios do período"
      />
      {exercises === undefined || exercises.length === 0 ? (
        <EmptyState
          description="Nenhum exercício com séries registradas neste período."
          title="Período sem exercícios"
        />
      ) : (
        <Card padding="none" style={styles.list}>
          {exercises.map((exercise, index) => (
            <View key={exercise.id}>
              {index > 0 && <Divider spacingY="none" />}
              <ListRow
                onPress={() =>
                  router.push({ pathname: '/exercicio/[id]', params: { id: exercise.id } })
                }
                showChevron
                subtitle={exercise.primaryMuscles === '' ? undefined : exercise.primaryMuscles}
                title={exercise.name}
                trailing={
                  <Badge
                    label={`${exercise.sessionCount}×`}
                    tone={exercise.sessionCount >= 4 ? 'primary' : 'neutral'}
                  />
                }
                value={relativeDayLabel(exercise.lastDate, today)}
              />
            </View>
          ))}
        </Card>
      )}

      <SectionHeader title="Treinos recentes" />
      {workouts === undefined || workouts.length === 0 ? (
        <EmptyState description="Nenhum treino concluído neste período." title="Período sem treinos" />
      ) : (
        <Card padding="none" style={styles.list}>
          {workouts.slice(0, 5).map((workout, index) => (
            <View key={workout.id}>
              {index > 0 && <Divider spacingY="none" />}
              <ListRow
                onPress={() => router.push({ pathname: '/sessao/[id]', params: { id: workout.id } })}
                showChevron
                subtitle={`${workout.setCount} séries · ${formatVolume(workout.totalVolumeKg)}`}
                title={workout.name ?? 'Treino livre'}
                value={relativeDayLabel(workout.date, today)}
              />
            </View>
          ))}
        </Card>
      )}

      {hasData && (
        <View style={styles.footer}>
          <Button
            fullWidth
            label="Ver histórico completo"
            onPress={() => router.push('/historico')}
            variant="secondary"
          />
        </View>
      )}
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
  chartCard: {
    gap: spacing.md,
  },
  list: {
    overflow: 'hidden',
  },
  footer: {
    marginTop: spacing.xxl,
  },
});
