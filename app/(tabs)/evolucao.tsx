import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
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
import { useTrainedDates, useWorkoutHistory } from '@/hooks/useWorkoutData';
import { palette, radius, spacing } from '@/theme';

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
  const maxWeekCount = Math.max(1, ...weeks.map((week) => week.trainedCount));

  return (
    <Screen>
      <View style={styles.header}>
        <Text color="tertiary" variant="label">
          Evolução
        </Text>
        <Text variant="title1">Volume e frequência</Text>
      </View>

      <SegmentedControl onChange={setPeriod} options={periodOptions} value={period} />

      <SectionHeader title="Resumo do período" />
      <View style={styles.grid}>
        <StatCard
          hint="Concluídos"
          label="Treinos"
          value={hasData ? String(totals.count) : undefined}
        />
        <StatCard
          hint="Séries de trabalho"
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
          <View style={styles.chart}>
            {weeks.map((week) => (
              <View key={week.weekStart} style={styles.barColumn}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: Math.max(4, (week.trainedCount / maxWeekCount) * 88),
                      backgroundColor:
                        week.completion >= 1 ? palette.success : palette.primary,
                    },
                  ]}
                />
                <Text color="tertiary" tabular variant="caption">
                  {week.trainedCount}
                </Text>
              </View>
            ))}
          </View>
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
        action={
          hasData ? (
            <Button label="Ver tudo" onPress={() => router.push('/historico')} size="sm" variant="ghost" />
          ) : undefined
        }
        title="Treinos do período"
      />
      {workouts === undefined || workouts.length === 0 ? (
        <EmptyState
          description="Nenhum treino concluído neste período."
          title="Período sem treinos"
        />
      ) : (
        <Card padding="none" style={styles.list}>
          {workouts.slice(0, 6).map((workout, index) => (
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

      <Card style={styles.note} variant="outlined">
        <Text color="secondary" variant="caption">
          Gráficos por exercício, recordes pessoais e 1RM estimado entram na Fase 3. Aumento de carga sozinho não será
          tratado como evolução: repetições e volume também contam.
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
  grid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  chartCard: {
    gap: spacing.md,
  },
  chart: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: spacing.sm,
    height: 112,
    justifyContent: 'space-between',
  },
  barColumn: {
    alignItems: 'center',
    flex: 1,
    gap: spacing.xs,
  },
  bar: {
    borderRadius: radius.sm,
    width: '100%',
  },
  list: {
    overflow: 'hidden',
  },
  note: {
    marginTop: spacing.xxl,
  },
});
