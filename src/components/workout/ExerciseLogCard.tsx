import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Badge, Button, Card, Chip, Divider, Input, Text } from '@/components/ui';
import { relativeDayLabel, toDateKey } from '@/domain/dates';
import { describePrimaryMuscles } from '@/domain/exercise';
import {
  countWorkingSets,
  formatRepsSequence,
  formatWeight,
  heaviestWeight,
  SET_TYPE_CHIP_LABELS,
  SET_TYPE_LABELS,
  SET_TYPE_PRESCRIBED_RIR,
  SET_TYPE_SHORT_LABELS,
  SET_TYPES,
  totalVolume,
  workingSets,
  type SetType,
} from '@/domain/volume';
import type { LoggedSet, WorkoutExerciseEntry } from '@/domain/workout';
import { useDeleteSet, useLastPerformance, useLogSet } from '@/hooks/useWorkoutData';
import { confirmAction, errorMessage, notify } from '@/lib/dialogs';
import { parseDecimal, parseInteger } from '@/lib/number';
import { palette, radius, spacing } from '@/theme';

export interface ExerciseLogCardProps {
  workoutId: string;
  entry: WorkoutExerciseEntry;
  position: number;
  onRemove: () => void;
}

/** Opcoes rapidas de RIR. `null` = nao informado. */
const RIR_OPTIONS: (number | null)[] = [null, 0, 1, 2, 3, 4];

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
  const [rpe, setRpe] = useState('');
  const [rir, setRir] = useState<number | null>(null);
  const [setType, setSetType] = useState<SetType>('work');
  const [error, setError] = useState<string | undefined>(undefined);

  const volume = totalVolume(entry.sets, { isUnilateral: entry.exercise.isUnilateral });
  const workingCount = countWorkingSets(entry.sets);
  const prescribedRir = SET_TYPE_PRESCRIBED_RIR[setType];

  function handleLog() {
    const weightValue = parseDecimal(weight);
    const repsValue = parseInteger(reps);
    const rpeValue = parseDecimal(rpe);

    if (repsValue === null || repsValue <= 0) {
      setError('Informe as repetições.');
      return;
    }
    if (weight.trim() !== '' && weightValue === null) {
      setError('Carga inválida.');
      return;
    }
    if (rpe.trim() !== '' && (rpeValue === null || rpeValue < 1 || rpeValue > 10)) {
      setError('RPE deve ficar entre 1 e 10.');
      return;
    }

    setError(undefined);
    logSet.mutate(
      {
        workoutExerciseId: entry.id,
        weightKg: weightValue,
        repetitions: repsValue,
        rpe: rpeValue,
        rir,
        setType,
      },
      {
        onSuccess: () => {
          setRpe('');
          setRir(null);
        },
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
        isUnilateral={entry.exercise.isUnilateral}
        sets={last?.sets}
      />

      {entry.sets.length > 0 && (
        <View style={styles.sets}>
          {entry.sets.map((set) => (
            <SetRow key={set.id} onDelete={() => deleteSet.mutate(set.id)} set={set} />
          ))}

          <Divider spacingY="sm" />
          <Text color="tertiary" variant="caption">
            {`${workingCount} série(s) de trabalho · ${Math.round(volume).toLocaleString('pt-BR')} kg`}
          </Text>
        </View>
      )}

      <View style={styles.typeRow}>
        {SET_TYPES.map((type) => (
          <Chip
            key={type}
            label={SET_TYPE_CHIP_LABELS[type]}
            onPress={() => setSetType(type)}
            selected={setType === type}
          />
        ))}
      </View>

      <View style={styles.form}>
        <View style={styles.formField}>
          <Input
            align="center"
            inputMode="decimal"
            label="Carga (kg)"
            onChangeText={setWeight}
            placeholder="0"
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
        <View style={styles.formField}>
          <Input
            align="center"
            inputMode="decimal"
            label="RPE"
            onChangeText={setRpe}
            placeholder="—"
            value={rpe}
          />
        </View>
      </View>

      <View style={styles.rirBlock}>
        <View style={styles.rirHeader}>
          <Text color="tertiary" variant="label">
            RIR
          </Text>
          {prescribedRir !== null && (
            <Text color="tertiary" variant="caption">
              {`protocolo: ${prescribedRir}`}
            </Text>
          )}
        </View>
        <View style={styles.rirRow}>
          {RIR_OPTIONS.map((option) => (
            <Chip
              key={option === null ? 'none' : option}
              label={option === null ? '—' : String(option)}
              onPress={() => setRir(option)}
              selected={rir === option}
            />
          ))}
        </View>
      </View>

      {error !== undefined && (
        <Text color="danger" variant="caption">
          {error}
        </Text>
      )}

      <View style={styles.actions}>
        <Button label="Remover" onPress={() => void confirmRemove()} size="sm" variant="ghost" />
        <Button
          haptic
          label={`Registrar ${SET_TYPE_LABELS[setType].toLowerCase()}`}
          loading={logSet.isPending}
          onPress={handleLog}
          size="sm"
        />
      </View>
    </Card>
  );
}

function SetRow({ set, onDelete }: { set: LoggedSet; onDelete: () => void }) {
  return (
    <View style={styles.setRow}>
      <View style={[styles.setTag, tagStyles[set.setType]]}>
        <Text color="tertiary" variant="label">
          {SET_TYPE_SHORT_LABELS[set.setType]}
        </Text>
      </View>
      <Text style={styles.setValue} tabular variant="bodyMedium">
        {set.weightKg === null ? '—' : `${formatWeight(set.weightKg)} kg`}
      </Text>
      <Text color="secondary" style={styles.setValue} tabular variant="body">
        {set.repetitions === null ? '—' : `${set.repetitions} reps`}
      </Text>
      {set.rir !== null && set.rir !== undefined && (
        <Text color="tertiary" tabular variant="caption">
          {`${set.rir} RIR`}
        </Text>
      )}
      <Button label="×" onPress={onDelete} size="sm" variant="ghost" />
    </View>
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

  const working = workingSets(sets);
  const weight = heaviestWeight(sets);
  const when = relativeDayLabel(date, toDateKey(new Date()));

  return (
    <View style={styles.lastBox}>
      <Text color="tertiary" variant="label">
        {`Último treino · ${when}`}
      </Text>
      <Text tabular variant="bodyMedium">
        {weight === null ? '—' : `${formatWeight(weight)} kg${isUnilateral ? ' de cada lado' : ''}`}
      </Text>
      <Text color="secondary" tabular variant="caption">
        {`${formatRepsSequence(sets)}${working.length > 0 ? ` · ${working.length} de trabalho` : ''}`}
      </Text>
    </View>
  );
}

const tagStyles = StyleSheet.create({
  warmup: { backgroundColor: palette.surfaceElevated },
  feeder: { backgroundColor: palette.surfaceElevated },
  work: { backgroundColor: palette.primarySoft },
  top: { backgroundColor: palette.warningSoft },
});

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
    borderRadius: radius.md,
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
  setTag: {
    alignItems: 'center',
    borderRadius: radius.sm,
    justifyContent: 'center',
    minWidth: 26,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
  },
  setValue: {
    flex: 1,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  form: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  formField: {
    flex: 1,
    minWidth: 0,
  },
  rirBlock: {
    gap: spacing.sm,
  },
  rirHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  rirRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  actions: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
