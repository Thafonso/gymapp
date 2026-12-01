import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { MuscleMap, MuscleMapLegend } from '@/components/muscle-map';
import type { BodyModel, BodyView } from '@/components/muscle-map';
import {
  Badge,
  Card,
  Divider,
  EmptyState,
  ListRow,
  Screen,
  SectionHeader,
  SegmentedControl,
  Text,
} from '@/components/ui';
import { describePrimaryMuscles, EQUIPMENT_LABELS, REGION_LABELS } from '@/domain/exercise';
import { countEmphasis, highlightsForExercises, summarizeMuscleWorkload } from '@/domain/muscleMap';
import { useExercisesForMuscle, useMuscleGroups } from '@/hooks/useExerciseData';
import { useSplit } from '@/hooks/useSplitData';
import { useWorkout } from '@/hooks/useWorkoutData';
import { spacing } from '@/theme';

const VIEW_OPTIONS = [
  { value: 'front' as BodyView, label: 'Frente' },
  { value: 'back' as BodyView, label: 'Costas' },
];

const MODEL_OPTIONS = [
  { value: 'male' as BodyModel, label: 'Masculino' },
  { value: 'female' as BodyModel, label: 'Feminino' },
];

/**
 * Mapa muscular. Sem parametros, serve para explorar: tocar num musculo
 * lista os exercicios dele. Com `splitDayId` ou `workoutId`, destaca os
 * musculos daquele treino.
 */
export default function MapaScreen() {
  const params = useLocalSearchParams<{ splitDayId?: string; splitId?: string; workoutId?: string }>();
  const navigation = useNavigation();

  const [view, setView] = useState<BodyView>('front');
  const [model, setModel] = useState<BodyModel>('male');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const { data: split } = useSplit(params.splitId);
  const { data: workout } = useWorkout(params.workoutId);
  const { data: muscleGroups } = useMuscleGroups();

  const contextExercises = useMemo(() => {
    if (workout !== null && workout !== undefined) {
      return workout.exercises.map((entry) => entry.exercise);
    }
    if (split !== null && split !== undefined && params.splitDayId !== undefined) {
      const day = split.days.find((item) => item.id === params.splitDayId);
      return (day?.exercises ?? []).map((entry) => entry.exercise);
    }
    return [];
  }, [params.splitDayId, split, workout]);

  const contextName = useMemo(() => {
    if (workout !== null && workout !== undefined) {
      return workout.name ?? 'Treino';
    }
    if (split !== null && split !== undefined && params.splitDayId !== undefined) {
      return split.days.find((item) => item.id === params.splitDayId)?.name ?? split.name;
    }
    return null;
  }, [params.splitDayId, split, workout]);

  useEffect(() => {
    navigation.setOptions({ title: contextName ?? 'Mapa muscular' });
  }, [contextName, navigation]);

  const highlights = useMemo(() => highlightsForExercises(contextExercises), [contextExercises]);
  const counts = useMemo(() => countEmphasis(highlights), [highlights]);
  const workload = useMemo(() => summarizeMuscleWorkload(contextExercises), [contextExercises]);

  const selectedMuscle = useMemo(
    () => (muscleGroups ?? []).find((muscle) => muscle.slug === selectedSlug) ?? null,
    [muscleGroups, selectedSlug],
  );

  const { data: muscleExercises } = useExercisesForMuscle(selectedMuscle?.id);

  return (
    <Screen>
      <View style={styles.header}>
        <Text color="tertiary" variant="label">
          {contextName === null ? 'Explorar' : 'Treino'}
        </Text>
        <Text variant="title1">{contextName ?? 'Mapa muscular'}</Text>
        <Text color="secondary" variant="caption">
          {contextName === null
            ? 'Toque em um músculo para ver os exercícios que o trabalham.'
            : `${counts.primary} músculo(s) principal(is) e ${counts.secondary} secundário(s).`}
        </Text>
      </View>

      <View style={styles.controls}>
        <SegmentedControl onChange={setView} options={VIEW_OPTIONS} value={view} />
        <SegmentedControl onChange={setModel} options={MODEL_OPTIONS} value={model} />
      </View>

      <Card style={styles.mapCard} variant="elevated">
        <MuscleMap
          height={420}
          highlights={highlights}
          model={model}
          onSelectMuscle={(slug) => setSelectedSlug((current) => (current === slug ? null : slug))}
          selectedSlug={selectedSlug}
          view={view}
        />
        <MuscleMapLegend
          primaryCount={contextName === null ? undefined : counts.primary}
          secondaryCount={contextName === null ? undefined : counts.secondary}
        />
      </Card>

      {selectedMuscle === null ? (
        <Card style={styles.hint} variant="outlined">
          <Text color="secondary" variant="caption">
            Toque em um músculo do desenho para ver os exercícios relacionados. Alguns aparecem
            apenas na outra vista — alterne entre frente e costas.
          </Text>
        </Card>
      ) : (
        <>
          <SectionHeader
            subtitle={REGION_LABELS[selectedMuscle.region]}
            title={selectedMuscle.name}
          />
          {muscleExercises === undefined || muscleExercises.length === 0 ? (
            <EmptyState
              description="Nenhum exercício do catálogo trabalha este músculo."
              title="Sem exercícios"
            />
          ) : (
            <Card padding="none" style={styles.list}>
              {muscleExercises.map((exercise, index) => {
                const isPrimary = exercise.primaryMuscles.some(
                  (muscle) => muscle.slug === selectedMuscle.slug,
                );
                return (
                  <View key={exercise.id}>
                    {index > 0 && <Divider spacingY="none" />}
                    <ListRow
                      onPress={() =>
                        router.push({ pathname: '/exercicio/[id]', params: { id: exercise.id } })
                      }
                      showChevron
                      subtitle={describePrimaryMuscles(exercise)}
                      title={exercise.name}
                      titleLines={2}
                      trailing={
                        <Badge
                          label={isPrimary ? 'principal' : 'secundário'}
                          tone={isPrimary ? 'primary' : 'neutral'}
                        />
                      }
                      value={EQUIPMENT_LABELS[exercise.equipment]}
                    />
                  </View>
                );
              })}
            </Card>
          )}
        </>
      )}

      {workload.length > 0 && (
        <>
          <SectionHeader subtitle="Neste treino" title="Músculos trabalhados" />
          <Card padding="none" style={styles.list}>
            {workload.map((item, index) => (
              <View key={item.slug}>
                {index > 0 && <Divider spacingY="none" />}
                <ListRow
                  onPress={() => setSelectedSlug(item.slug)}
                  selected={selectedSlug === item.slug}
                  subtitle={
                    item.primaryCount > 0
                      ? `${item.primaryCount} exercício(s) como principal`
                      : `${item.secondaryCount} exercício(s) como secundário`
                  }
                  title={item.name}
                  trailing={
                    <Badge
                      label={item.primaryCount > 0 ? 'principal' : 'secundário'}
                      tone={item.primaryCount > 0 ? 'primary' : 'neutral'}
                    />
                  }
                />
              </View>
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  controls: {
    gap: spacing.md,
  },
  mapCard: {
    alignItems: 'center',
    gap: spacing.lg,
    marginTop: spacing.lg,
  },
  hint: {
    marginTop: spacing.lg,
  },
  list: {
    overflow: 'hidden',
  },
});
