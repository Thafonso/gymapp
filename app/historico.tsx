import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  Card,
  Divider,
  EmptyState,
  ListRow,
  Screen,
  SectionHeader,
  SegmentedControl,
  Text,
} from '@/components/ui';
import { relativeDayLabel, toDateKey } from '@/domain/dates';
import { DEFAULT_PERIOD, PERIOD_OPTIONS, resolvePeriodRange, type PeriodKey } from '@/domain/period';
import { formatVolume } from '@/domain/volume';
import { useWorkoutHistory } from '@/hooks/useWorkoutData';
import { formatDuration } from '@/lib/number';
import { spacing } from '@/theme';

export default function HistoricoScreen() {
  const [period, setPeriod] = useState<PeriodKey>(DEFAULT_PERIOD);
  const today = toDateKey(new Date());

  const periodOptions = useMemo(
    () => PERIOD_OPTIONS.filter((option) => option.days !== null).map(({ key, label }) => ({
      value: key,
      label,
    })),
    [],
  );

  const range = resolvePeriodRange(period);
  const filter = useMemo(
    () =>
      range === null
        ? {}
        : { from: toDateKey(range.from), to: toDateKey(range.to) },
    // `range` é recriado a cada render; a janela só muda quando o período muda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [period],
  );

  const { data: workouts, isLoading } = useWorkoutHistory(filter);

  const totals = useMemo(() => {
    const list = workouts ?? [];
    return {
      count: list.length,
      volume: list.reduce((sum, workout) => sum + workout.totalVolumeKg, 0),
      sets: list.reduce((sum, workout) => sum + workout.setCount, 0),
    };
  }, [workouts]);

  return (
    <Screen>
      <SegmentedControl onChange={setPeriod} options={periodOptions} value={period} />

      <SectionHeader title="No período" />
      <Card style={styles.totals} variant="elevated">
        <Total label="Treinos" value={String(totals.count)} />
        <Total label="Séries" value={String(totals.sets)} />
        <Total label="Volume" value={formatVolume(totals.volume)} />
      </Card>

      <SectionHeader title="Treinos" />
      {workouts === undefined || workouts.length === 0 ? (
        <EmptyState
          description={
            isLoading
              ? 'Carregando…'
              : 'Nenhum treino concluído neste período. Treinos descartados não entram no histórico.'
          }
          title="Sem treinos"
        />
      ) : (
        <Card padding="none" style={styles.list}>
          {workouts.map((workout, index) => (
            <View key={workout.id}>
              {index > 0 && <Divider spacingY="none" />}
              <ListRow
                onPress={() =>
                  router.push({ pathname: '/sessao/[id]', params: { id: workout.id } })
                }
                showChevron
                subtitle={`${workout.exerciseCount} exercícios · ${workout.setCount} séries · ${formatVolume(
                  workout.totalVolumeKg,
                )}`}
                title={workout.name ?? 'Treino livre'}
                value={`${relativeDayLabel(workout.date, today)} · ${formatDuration(
                  workout.durationSeconds,
                )}`}
              />
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}

function Total({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.total}>
      <Text color="tertiary" variant="label">
        {label}
      </Text>
      <Text tabular variant="title3">
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  totals: {
    flexDirection: 'row',
    gap: spacing.xl,
  },
  total: {
    gap: spacing.xxs,
  },
  list: {
    overflow: 'hidden',
  },
});
