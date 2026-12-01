import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Chip, Divider, Input, ListRow, Text } from '@/components/ui';
import {
  describePrimaryMuscles,
  EQUIPMENT_LABELS,
  REGION_LABELS,
  type AnatomicalRegion,
} from '@/domain/exercise';
import { useExercises } from '@/hooks/useExerciseData';
import { useAddExerciseToDay } from '@/hooks/useSplitData';
import { useAddExerciseToWorkout } from '@/hooks/useWorkoutData';
import { errorMessage, notify } from '@/lib/dialogs';
import { palette, spacing } from '@/theme';

const REGIONS = Object.keys(REGION_LABELS) as AnatomicalRegion[];

/**
 * Escolhe um exercicio para um dia da divisao (`splitDayId`) ou para o
 * treino em andamento (`workoutId`).
 */
export default function SelecionarExercicioScreen() {
  const params = useLocalSearchParams<{ splitDayId?: string; workoutId?: string }>();
  const insets = useSafeAreaInsets();

  const [search, setSearch] = useState('');
  const [region, setRegion] = useState<AnatomicalRegion | null>(null);

  const filter = useMemo(
    () => ({
      ...(search.trim() === '' ? {} : { search }),
      ...(region === null ? {} : { region }),
    }),
    [search, region],
  );

  const { data: exercises, isLoading } = useExercises(filter);
  const addToDay = useAddExerciseToDay();
  const addToWorkout = useAddExerciseToWorkout();

  const isPending = addToDay.isPending || addToWorkout.isPending;

  function handleSelect(exerciseId: string) {
    const onError = (error: unknown) =>
      notify('Não foi possível adicionar', errorMessage(error));

    if (params.splitDayId !== undefined) {
      addToDay.mutate(
        { splitDayId: params.splitDayId, exerciseId },
        { onSuccess: () => router.back(), onError },
      );
      return;
    }

    if (params.workoutId !== undefined) {
      addToWorkout.mutate(
        { workoutId: params.workoutId, exerciseId },
        { onSuccess: () => router.back(), onError },
      );
      return;
    }

    notify('Destino não informado', 'Volte e tente novamente.');
  }

  return (
    <View style={styles.root}>
      <View style={styles.controls}>
        <Input
          autoCorrect={false}
          onChangeText={setSearch}
          placeholder="Buscar exercício"
          value={search}
        />

        <FlatList
          contentContainerStyle={styles.chips}
          data={[null, ...REGIONS]}
          horizontal
          keyExtractor={(item) => item ?? 'all'}
          renderItem={({ item }) => (
            <Chip
              label={item === null ? 'Todos' : REGION_LABELS[item]}
              onPress={() => setRegion(item)}
              selected={region === item}
            />
          )}
          showsHorizontalScrollIndicator={false}
        />
      </View>

      <FlatList
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + spacing.xxl }]}
        data={exercises ?? []}
        ItemSeparatorComponent={() => <Divider spacingY="none" />}
        keyExtractor={(exercise) => exercise.id}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text color="secondary" variant="body">
              {isLoading ? 'Carregando…' : 'Nenhum exercício encontrado.'}
            </Text>
            {!isLoading && (
              <Button
                label="Criar exercício"
                onPress={() => router.push('/exercicios/novo')}
                size="sm"
                variant="secondary"
              />
            )}
          </View>
        }
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <ListRow
            disabled={isPending}
            onPress={() => handleSelect(item.id)}
            subtitle={describePrimaryMuscles(item)}
            title={item.name}
            value={EQUIPMENT_LABELS[item.equipment]}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: palette.background,
    flex: 1,
  },
  controls: {
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  chips: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  list: {
    paddingTop: spacing.md,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.huge,
  },
});
