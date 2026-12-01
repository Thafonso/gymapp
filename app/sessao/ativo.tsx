import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, EmptyState, Screen, SectionHeader, Text } from '@/components/ui';
import { ExerciseLogCard } from '@/components/workout/ExerciseLogCard';
import { countWorkingSets, totalVolume } from '@/domain/volume';
import {
  useActiveWorkout,
  useDiscardWorkout,
  useFinishWorkout,
  useRemoveWorkoutExercise,
} from '@/hooks/useWorkoutData';
import { confirmAction } from '@/lib/dialogs';
import { formatDuration } from '@/lib/number';
import { spacing } from '@/theme';

export default function TreinoAtivoScreen() {
  const { data: workout, isLoading } = useActiveWorkout();
  const finishWorkout = useFinishWorkout();
  const discardWorkout = useDiscardWorkout();
  const removeExercise = useRemoveWorkoutExercise();

  const elapsed = useElapsedSeconds(workout?.startedAt ?? null);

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
        <EmptyState
          actionLabel="Ver divisões"
          description="Escolha um treino da sua divisão para começar."
          onAction={() => router.replace('/treino')}
          title="Nenhum treino em andamento"
        />
      </Screen>
    );
  }

  const workoutId = workout.id;

  const sessionVolume = workout.exercises.reduce(
    (sum, entry) => sum + totalVolume(entry.sets, { isUnilateral: entry.exercise.isUnilateral }),
    0,
  );
  const loggedSets = workout.exercises.reduce(
    (sum, entry) => sum + countWorkingSets(entry.sets),
    0,
  );

  async function handleFinish() {
    if (loggedSets === 0) {
      const discard = await confirmAction({
        title: 'Nenhuma série de trabalho',
        message:
          'Só aquecimento e feeder foram registrados. Um treino sem série de trabalho não entra no histórico. Descartar?',
        confirmLabel: 'Descartar',
        cancelLabel: 'Continuar treinando',
        destructive: true,
      });
      if (discard) {
        discardWorkout.mutate(workoutId, { onSuccess: () => router.replace('/treino') });
      }
      return;
    }

    const confirmed = await confirmAction({
      title: 'Encerrar treino',
      message: `${loggedSets} série(s) de trabalho registradas. Encerrar agora?`,
      confirmLabel: 'Encerrar',
    });
    if (confirmed) {
      finishWorkout.mutate(workoutId, {
        onSuccess: () => router.replace({ pathname: '/sessao/[id]', params: { id: workoutId } }),
      });
    }
  }

  async function handleDiscard() {
    const confirmed = await confirmAction({
      title: 'Descartar treino',
      message: 'Tudo que foi registrado neste treino será perdido.',
      confirmLabel: 'Descartar',
      destructive: true,
    });
    if (confirmed) {
      discardWorkout.mutate(workoutId, { onSuccess: () => router.replace('/treino') });
    }
  }

  return (
    <Screen>
      <Card style={styles.summary} variant="elevated">
        <View>
          <Text color="tertiary" variant="label">
            Em andamento
          </Text>
          <Text variant="title2">{workout.name ?? 'Treino livre'}</Text>
        </View>

        <View style={styles.summaryStats}>
          <SummaryStat label="Tempo" value={formatDuration(elapsed)} />
          <SummaryStat label="Trabalho" value={String(loggedSets)} />
          <SummaryStat
            label="Volume"
            value={`${Math.round(sessionVolume).toLocaleString('pt-BR')} kg`}
          />
        </View>
      </Card>

      {workout.exercises.length === 0 ? (
        <View style={styles.emptyWrapper}>
          <EmptyState
            actionLabel="Adicionar exercício"
            description="Adicione os exercícios que você vai fazer agora."
            onAction={() =>
              router.push({ pathname: '/selecionar-exercicio', params: { workoutId } })
            }
            title="Treino sem exercícios"
          />
        </View>
      ) : (
        <View style={styles.exercises}>
          {workout.exercises.map((entry, index) => (
            <ExerciseLogCard
              entry={entry}
              key={entry.id}
              onRemove={() => removeExercise.mutate(entry.id)}
              position={index + 1}
              workoutId={workoutId}
            />
          ))}
        </View>
      )}

      <SectionHeader title="Encerrar" />
      <View style={styles.footer}>
        <Button
          label="Adicionar exercício"
          onPress={() => router.push({ pathname: '/selecionar-exercicio', params: { workoutId } })}
          size="md"
          variant="secondary"
        />
        {workout.exercises.length > 0 && (
          <Button
            label="Ver mapa muscular"
            onPress={() => router.push({ pathname: '/mapa', params: { workoutId } })}
            size="md"
            variant="ghost"
          />
        )}
        <Button
          fullWidth
          haptic
          label="Encerrar treino"
          loading={finishWorkout.isPending}
          onPress={() => void handleFinish()}
        />
        <Button
          label="Descartar treino"
          onPress={() => void handleDiscard()}
          size="sm"
          variant="ghost"
        />
      </View>
    </Screen>
  );
}

function SummaryStat({ label, value }: { label: string; value: string }) {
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

/** Conta o tempo decorrido desde o inicio, atualizando a cada 30 s. */
function useElapsedSeconds(startedAt: string | null): number | null {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (startedAt === null) {
      return;
    }
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, [startedAt]);

  if (startedAt === null) {
    return null;
  }
  return Math.max(0, Math.round((now - new Date(startedAt).getTime()) / 1000));
}

const styles = StyleSheet.create({
  summary: {
    gap: spacing.lg,
  },
  summaryStats: {
    flexDirection: 'row',
    gap: spacing.xl,
  },
  stat: {
    gap: spacing.xxs,
  },
  emptyWrapper: {
    marginTop: spacing.xl,
  },
  exercises: {
    gap: spacing.lg,
    marginTop: spacing.xl,
  },
  footer: {
    gap: spacing.md,
  },
});
