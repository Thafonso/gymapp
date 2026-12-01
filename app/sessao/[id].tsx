import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { MuscleMap, MuscleMapLegend } from '@/components/muscle-map';
import type { BodyView } from '@/components/muscle-map';
import { Badge, Card, Chip, Divider, EmptyState, Screen, SectionHeader, Text } from '@/components/ui';
import { fromDateKey } from '@/domain/dates';
import { describePrimaryMuscles } from '@/domain/exercise';
import {
  countWorkingSets,
  formatRepsSequence,
  formatWeight,
  heaviestWeight,
  SET_TYPE_SHORT_LABELS,
  totalVolume,
} from '@/domain/volume';
import { WORKOUT_STATUS_LABELS } from '@/domain/workout';
import { countEmphasis, highlightsForExercises } from '@/domain/muscleMap';
import { useWorkout } from '@/hooks/useWorkoutData';
import { formatDuration } from '@/lib/number';
import { spacing } from '@/theme';

export default function SessaoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: workout, isLoading } = useWorkout(id);
  const [view, setView] = useState<BodyView>('front');

  const highlights = useMemo(
    () => highlightsForExercises((workout?.exercises ?? []).map((entry) => entry.exercise)),
    [workout],
  );
  const counts = countEmphasis(highlights);

  if (isLoading) {
    return (
      <Screen>
        <Text color="secondary">Carregando…</Text>
      </Screen>
    );
  }

  if (workout === null || workout === undefined) {
    return (
      <Screen>
        <EmptyState description="Este treino não está mais no histórico." title="Treino não encontrado" />
      </Screen>
    );
  }

  const sessionVolume = workout.exercises.reduce(
    (sum, entry) => sum + totalVolume(entry.sets, { isUnilateral: entry.exercise.isUnilateral }),
    0,
  );
  const workingSetCount = workout.exercises.reduce(
    (sum, entry) => sum + countWorkingSets(entry.sets),
    0,
  );

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text variant="title1">{workout.name ?? 'Treino livre'}</Text>
          {workout.status !== 'completed' && (
            <Badge
              label={WORKOUT_STATUS_LABELS[workout.status].toLowerCase()}
              tone={workout.status === 'in_progress' ? 'warning' : 'neutral'}
            />
          )}
        </View>
        <Text color="secondary" variant="body">
          {formatFullDate(workout.date)}
        </Text>
      </View>

      <Card style={styles.stats} variant="elevated">
        <Stat label="Duração" value={formatDuration(workout.durationSeconds)} />
        <Stat label="Trabalho" value={String(workingSetCount)} />
        <Stat label="Volume" value={`${Math.round(sessionVolume).toLocaleString('pt-BR')} kg`} />
      </Card>

      {workout.exercises.length > 0 && (
        <>
          <SectionHeader subtitle="Primários e secundários" title="Músculos trabalhados" />
          <Card style={styles.mapCard}>
            <View style={styles.mapViews}>
              <Chip label="Frente" onPress={() => setView('front')} selected={view === 'front'} />
              <Chip label="Costas" onPress={() => setView('back')} selected={view === 'back'} />
            </View>
            <MuscleMap height={320} highlights={highlights} view={view} />
            <MuscleMapLegend primaryCount={counts.primary} secondaryCount={counts.secondary} />
          </Card>
        </>
      )}

      {workout.exercises.length === 0 ? (
        <View style={styles.empty}>
          <EmptyState
            description="Nenhum exercício foi registrado neste treino."
            title="Treino vazio"
          />
        </View>
      ) : (
        workout.exercises.map((entry, index) => {
          const weight = heaviestWeight(entry.sets);
          return (
            <View key={entry.id}>
              <SectionHeader
                subtitle={describePrimaryMuscles(entry.exercise)}
                title={`${index + 1}. ${entry.exercise.name}`}
              />
              <Card padding="none" style={styles.exerciseCard}>
                <View style={styles.exerciseSummary}>
                  <Text tabular variant="bodyMedium">
                    {weight === null
                      ? '—'
                      : `${formatWeight(weight)} kg${entry.exercise.isUnilateral ? ' de cada lado' : ''}`}
                  </Text>
                  <Text color="secondary" tabular variant="caption">
                    {formatRepsSequence(entry.sets)}
                  </Text>
                </View>

                {entry.sets.map((set) => (
                  <View key={set.id}>
                    <Divider spacingY="none" />
                    <View style={styles.setRow}>
                      <Text color="tertiary" style={styles.setNumber} tabular variant="caption">
                        {`${set.setNumber}ª`}
                      </Text>
                      <Text color="tertiary" style={styles.setType} variant="label">
                        {SET_TYPE_SHORT_LABELS[set.setType]}
                      </Text>
                      <Text style={styles.setCell} tabular variant="body">
                        {set.weightKg === null ? '—' : `${formatWeight(set.weightKg)} kg`}
                      </Text>
                      <Text color="secondary" style={styles.setCell} tabular variant="body">
                        {set.repetitions === null ? '—' : `${set.repetitions} reps`}
                      </Text>
                      {set.rir !== null && set.rir !== undefined && (
                        <Text color="tertiary" tabular variant="caption">
                          {`${set.rir} RIR`}
                        </Text>
                      )}
                    </View>
                  </View>
                ))}
              </Card>
            </View>
          );
        })
      )}

      {workout.notes !== null && (
        <>
          <SectionHeader title="Observações" />
          <Card>
            <Text color="secondary" variant="body">
              {workout.notes}
            </Text>
          </Card>
        </>
      )}
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text color="tertiary" variant="label">
        {label}
      </Text>
      <Text tabular variant="title3">
        {value}
      </Text>
    </View>
  );
}

function formatFullDate(dateKey: string): string {
  return fromDateKey(dateKey).toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  headerTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  stats: {
    flexDirection: 'row',
    gap: spacing.xl,
  },
  stat: {
    gap: spacing.xxs,
  },
  empty: {
    marginTop: spacing.xl,
  },
  mapCard: {
    alignItems: 'center',
    gap: spacing.lg,
  },
  mapViews: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  exerciseCard: {
    overflow: 'hidden',
  },
  exerciseSummary: {
    gap: spacing.xxs,
    padding: spacing.lg,
  },
  setRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  setNumber: {
    width: 24,
  },
  setType: {
    width: 20,
  },
  setCell: {
    flex: 1,
  },
});
