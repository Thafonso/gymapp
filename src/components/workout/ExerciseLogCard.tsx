import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Badge, Button, Card, Divider, Input, Text } from '@/components/ui';
import { relativeDayLabel, toDateKey } from '@/domain/dates';
import { describePrimaryMuscles } from '@/domain/exercise';
import { formatRepsSequence, formatWeight, heaviestWeight, totalVolume } from '@/domain/volume';
import type { LoggedSet, WorkoutExerciseEntry } from '@/domain/workout';
import { useDeleteSet, useLastPerformance, useLogSet } from '@/hooks/useWorkoutData';
import { confirmAction, errorMessage, notify } from '@/lib/dialogs';
import { parseDecimal, parseInteger } from '@/lib/number';
import { palette, spacing } from '@/theme';

export interface ExerciseLogCardProps {
  workoutId: string;
  entry: WorkoutExerciseEntry;
  position: number;
  onRemove: () => void;
}

/**
 * Registro de series de um exercicio durante o treino.
 *
 * Mostra sempre o desempenho anterior (CLAUDE.md 3.3) e ja deixa os campos
 * preenchidos com a ultima carga, para o registro custar um toque.
 */
export function ExerciseLogCard({ workoutId, entry, position, onRemove }: ExerciseLogCardProps) {
  const { data: last } = useLastPerformance(entry.exerciseId, workoutId);
  const logSet = useLogSet();
  const deleteSet = useDeleteSet();

  const lastLoggedSet = entry.sets.at(-1);
  const suggestedWeight =
    lastLoggedSet?.weightKg ?? (last === null || last === undefined ? null : heaviestWeight(last.sets));
  const suggestedReps = lastLoggedSet?.repetitions ?? null;

  const [weight, setWeight] = useState(suggestedWeight === null ? '' : formatWeight(suggestedWeight));
  const [reps, setReps] = useState(suggestedReps === null ? '' : String(suggestedReps));
  const [isWarmup, setIsWarmup] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  const volume = totalVolume(entry.sets, { isUnilateral: entry.exercise.isUnilateral });

  function handleLog() {
    const weightValue = parseDecimal(weight);
    const repsValue = parseInteger(reps);

    if (repsValue === null || repsValue <= 0) {
      setError('Informe as repetições.');
      return;
    }
    if (weight.trim() !== '' && weightValue === null) {
      setError('Carga inválida.');
      return;
    }

    setError(undefined);
    logSet.mutate(
      {
        workoutExerciseId: entry.id,
        weightKg: weightValue,
        repetitions: repsValue,
        isWarmup,
      },
      {
        onSuccess: () => setIsWarmup(false),
        onError: (mutationError) =>
          notify('Não foi possível registrar', errorMessage(mutationError)),
      },
    );
  }

  async function confirmRemove() {
    const confirmed = await confirmAction({
      title: entry.exercise.name,
      message: 'Remover este exercício do treino?',
      confirmLabel: 'Remover',
      destructive: true,
    });
    if (confirmed) {
      onRemove();
    }
  }

  return (
    <Card style={styles.card} variant="elevated">
      <View style={styles.header}>
        <View style={styles.headerTexts}>
          <Text variant="title3">{`${position}. ${entry.exercise.name}`}</Text>
          <Text color="secondary" variant="caption">
            {describePrimaryMuscles(entry.exercise)}
          </Text>
        </View>
        {entry.exercise.isUnilateral && <Badge label="por lado" tone="neutral" />}
      </View>

      <LastPerformanceLine
        date={last?.date}
        sets={last?.sets}
        isUnilateral={entry.exercise.isUnilateral}
      />

      {entry.sets.length > 0 && (
        <View style={styles.sets}>
          {entry.sets.map((set) => (
            <View key={set.id} style={styles.setRow}>
              <Text color="tertiary" style={styles.setNumber} tabular variant="caption">
                {set.isWarmup ? 'A' : set.setNumber}
              </Text>
              <Text style={styles.setValue} tabular variant="bodyMedium">
                {set.weightKg === null ? '—' : `${formatWeight(set.weightKg)} kg`}
              </Text>
              <Text color="secondary" style={styles.setValue} tabular variant="body">
                {set.repetitions === null ? '—' : `${set.repetitions} reps`}
              </Text>
              <Button
                label="×"
                onPress={() => deleteSet.mutate(set.id)}
                size="sm"
                variant="ghost"
              />
            </View>
          ))}

          <Divider spacingY="sm" />
          <Text color="tertiary" variant="caption">
            {`Volume: ${Math.round(volume).toLocaleString('pt-BR')} kg`}
          </Text>
        </View>
      )}

      <View style={styles.form}>
        <View style={styles.formField}>
          <Input
            align="center"
            inputMode="decimal"
            label="Carga"
            onChangeText={setWeight}
            placeholder="0"
            suffix="kg"
            value={weight}
          />
        </View>
        <View style={styles.formField}>
          <Input
            align="center"
            inputMode="numeric"
            label="Reps"
            onChangeText={setReps}
            placeholder="0"
            value={reps}
          />
        </View>
      </View>

      {error !== undefined && (
        <Text color="danger" variant="caption">
          {error}
        </Text>
      )}

      <View style={styles.actions}>
        <Button
          label={isWarmup ? 'Aquecimento ✓' : 'Aquecimento'}
          onPress={() => setIsWarmup((current) => !current)}
          size="sm"
          variant={isWarmup ? 'secondary' : 'ghost'}
        />
        <View style={styles.actionsRight}>
          <Button label="Remover" onPress={() => void confirmRemove()} size="sm" variant="ghost" />
          <Button
            haptic
            label="Registrar série"
            loading={logSet.isPending}
            onPress={handleLog}
            size="sm"
          />
        </View>
      </View>
    </Card>
  );
}

function LastPerformanceLine({
  date,
  sets,
  isUnilateral,
}: {
  date?: string | undefined;
  sets?: LoggedSet[] | undefined;
  isUnilateral: boolean;
}) {
  if (date === undefined || sets === undefined || sets.length === 0) {
    return (
      <View style={styles.lastBox}>
        <Text color="tertiary" variant="caption">
          Primeira vez registrando este exercício.
        </Text>
      </View>
    );
  }

  const weight = heaviestWeight(sets);
  const when = relativeDayLabel(date, toDateKey(new Date()));

  return (
    <View style={styles.lastBox}>
      <Text color="tertiary" variant="label">
        Último treino · {when}
      </Text>
      <Text tabular variant="bodyMedium">
        {weight === null ? '—' : `${formatWeight(weight)} kg${isUnilateral ? ' de cada lado' : ''}`}
      </Text>
      <Text color="secondary" tabular variant="caption">
        {formatRepsSequence(sets)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.lg,
  },
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.md,
  },
  headerTexts: {
    flex: 1,
    gap: spacing.xxs,
  },
  lastBox: {
    backgroundColor: palette.surfaceSunken,
    borderRadius: 12,
    gap: spacing.xxs,
    padding: spacing.md,
  },
  sets: {
    gap: spacing.sm,
  },
  setRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  setNumber: {
    width: 16,
  },
  setValue: {
    flex: 1,
  },
  form: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  formField: {
    flex: 1,
  },
  actions: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionsRight: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
