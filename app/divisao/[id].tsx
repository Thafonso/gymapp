import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  Badge,
  Button,
  Card,
  Divider,
  EmptyState,
  ListRow,
  Screen,
  SectionHeader,
  Text,
} from '@/components/ui';
import { describePrimaryMuscles } from '@/domain/exercise';
import type { SplitDay, SplitDayExercise } from '@/domain/workout';
import {
  useAddDay,
  useDeleteSplit,
  useRemoveExerciseFromDay,
  useSetSplitActive,
  useSplit,
  useSwapDayExercises,
} from '@/hooks/useSplitData';
import { useActiveWorkout, useStartWorkout } from '@/hooks/useWorkoutData';
import { confirmAction, errorMessage, notify } from '@/lib/dialogs';
import { spacing } from '@/theme';

export default function DivisaoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();

  const { data: split, isLoading } = useSplit(id);
  const { data: activeWorkout } = useActiveWorkout();

  const addDay = useAddDay();
  const deleteSplit = useDeleteSplit();
  const setActive = useSetSplitActive();
  const removeExercise = useRemoveExerciseFromDay();
  const swapExercises = useSwapDayExercises();
  const startWorkout = useStartWorkout();

  useEffect(() => {
    if (split !== null && split !== undefined) {
      navigation.setOptions({ title: split.name });
    }
  }, [navigation, split]);

  if (isLoading) {
    return (
      <Screen>
        <Text color="secondary">Carregando…</Text>
      </Screen>
    );
  }

  if (split === null || split === undefined) {
    return (
      <Screen>
        <EmptyState
          description="Esta divisão pode ter sido removida."
          title="Divisão não encontrada"
        />
      </Screen>
    );
  }

  const loadedSplit = split;

  async function confirmDelete() {
    const confirmed = await confirmAction({
      title: 'Excluir divisão',
      message: 'Os treinos já registrados continuam no histórico. Só a divisão é removida.',
      confirmLabel: 'Excluir',
      destructive: true,
    });
    if (confirmed) {
      deleteSplit.mutate(id, { onSuccess: () => router.back() });
    }
  }

  async function confirmRemoveExercise(entry: SplitDayExercise) {
    const confirmed = await confirmAction({
      title: entry.exercise.name,
      message: 'Remover este exercício do treino?',
      confirmLabel: 'Remover',
      destructive: true,
    });
    if (confirmed) {
      removeExercise.mutate(entry.id);
    }
  }

  function handleStart(day: SplitDay) {
    if (day.exercises.length === 0) {
      notify('Treino vazio', 'Adicione pelo menos um exercício antes de começar.');
      return;
    }

    if (activeWorkout !== null && activeWorkout !== undefined) {
      notify(
        'Já existe um treino em andamento',
        'Termine ou descarte o treino atual antes de começar outro.',
      );
      return;
    }

    startWorkout.mutate(
      { splitDayId: day.id },
      {
        onSuccess: () => router.push('/sessao/ativo'),
        onError: (error) => notify('Não foi possível iniciar', errorMessage(error)),
      },
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text variant="title1">{loadedSplit.name}</Text>
          {loadedSplit.isActive && <Badge label="ativa" tone="primary" />}
        </View>
        {loadedSplit.description !== null && (
          <Text color="secondary" variant="body">
            {loadedSplit.description}
          </Text>
        )}
      </View>

      {!loadedSplit.isActive && (
        <Button
          label="Tornar esta a divisão ativa"
          onPress={() => setActive.mutate(id)}
          size="sm"
          variant="secondary"
        />
      )}

      {loadedSplit.days.map((day) => (
        <View key={day.id}>
          <SectionHeader
            subtitle={`${day.exercises.length} exercício${day.exercises.length === 1 ? '' : 's'}`}
            title={day.name}
          />

          <Card padding="none" style={styles.dayCard}>
            {day.exercises.length === 0 ? (
              <View style={styles.emptyDay}>
                <Text color="secondary" variant="caption">
                  Nenhum exercício neste treino ainda.
                </Text>
              </View>
            ) : (
              day.exercises.map((entry, index) => (
                <View key={entry.id}>
                  {index > 0 && <Divider spacingY="none" />}
                  <ListRow
                    subtitle={describePrimaryMuscles(entry.exercise)}
                    title={`${index + 1}. ${entry.exercise.name}`}
                    trailing={
                      <View style={styles.rowActions}>
                        <Button
                          disabled={index === 0}
                          label="↑"
                          onPress={() => {
                            const previous = day.exercises[index - 1];
                            if (previous !== undefined) {
                              swapExercises.mutate({ firstId: entry.id, secondId: previous.id });
                            }
                          }}
                          size="sm"
                          variant="ghost"
                        />
                        <Button
                          disabled={index === day.exercises.length - 1}
                          label="↓"
                          onPress={() => {
                            const next = day.exercises[index + 1];
                            if (next !== undefined) {
                              swapExercises.mutate({ firstId: entry.id, secondId: next.id });
                            }
                          }}
                          size="sm"
                          variant="ghost"
                        />
                        <Button
                          label="×"
                          onPress={() => void confirmRemoveExercise(entry)}
                          size="sm"
                          variant="ghost"
                        />
                      </View>
                    }
                  />
                </View>
              ))
            )}
          </Card>

          <View style={styles.dayActions}>
            <Button
              label="Adicionar exercício"
              onPress={() =>
                router.push({
                  pathname: '/selecionar-exercicio',
                  params: { splitDayId: day.id },
                })
              }
              size="sm"
              variant="secondary"
            />
            <Button
              haptic
              label="Iniciar treino"
              onPress={() => handleStart(day)}
              size="sm"
              variant="primary"
            />
          </View>

          {day.exercises.length > 0 && (
            <Button
              label="Ver mapa muscular"
              onPress={() =>
                router.push({
                  pathname: '/mapa',
                  params: { splitId: id, splitDayId: day.id },
                })
              }
              size="sm"
              variant="ghost"
            />
          )}
        </View>
      ))}

      <View style={styles.footer}>
        <Button
          label="Adicionar treino ao ciclo"
          onPress={() => addDay.mutate({ splitId: id, name: `Treino ${loadedSplit.days.length + 1}` })}
          size="sm"
          variant="ghost"
        />
        <Button
          label="Excluir divisão"
          onPress={() => void confirmDelete()}
          size="sm"
          variant="danger"
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  headerTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  dayCard: {
    overflow: 'hidden',
  },
  emptyDay: {
    padding: spacing.lg,
  },
  rowActions: {
    flexDirection: 'row',
  },
  dayActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  footer: {
    gap: spacing.md,
    marginTop: spacing.huge,
  },
});
