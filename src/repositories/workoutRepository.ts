/** Acesso as sessoes de treino: inicio, registro de series, historico. */

import { getDatabase } from '@/db/client';
import { newId } from '@/db/ids';
import { toDateKey, type DateKey } from '@/domain/dates';
import type {
  AnatomicalRegion,
  BodyView,
  Equipment,
  Exercise,
  ExerciseType,
  MuscleGroup,
} from '@/domain/exercise';
import { isWorkingSet, setVolume, type SetType } from '@/domain/volume';
import type {
  LastPerformance,
  LoggedSet,
  Workout,
  WorkoutExerciseEntry,
  WorkoutStatus,
  WorkoutSummary,
} from '@/domain/workout';

interface WorkoutRow {
  id: string;
  split_day_id: string | null;
  name: string | null;
  date: string;
  started_at: string | null;
  finished_at: string | null;
  duration_seconds: number | null;
  status: string;
  notes: string | null;
}

interface WorkoutExerciseRow {
  id: string;
  workout_id: string;
  exercise_id: string;
  position: number;
  notes: string | null;
  exercise_name: string;
  exercise_description: string | null;
  equipment: string;
  exercise_type: string;
  is_unilateral: number;
  is_custom: number;
}

interface SetRow {
  id: string;
  workout_exercise_id: string;
  set_number: number;
  weight_kg: number | null;
  repetitions: number | null;
  rpe: number | null;
  rir: number | null;
  set_type: string;
  completed_at: string | null;
}

interface MuscleLinkRow {
  exercise_id: string;
  role: string;
  id: string;
  slug: string;
  name: string;
  region: string;
  body_view: string;
}

function toMuscle(row: MuscleLinkRow): MuscleGroup {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    region: row.region as AnatomicalRegion,
    bodyView: row.body_view as BodyView,
  };
}

function toSet(row: SetRow): LoggedSet {
  return {
    id: row.id,
    setNumber: row.set_number,
    weightKg: row.weight_kg,
    repetitions: row.repetitions,
    rpe: row.rpe,
    rir: row.rir,
    setType: row.set_type as SetType,
    completedAt: row.completed_at,
  };
}

async function loadMuscles(exerciseIds: readonly string[]): Promise<Map<string, MuscleLinkRow[]>> {
  const grouped = new Map<string, MuscleLinkRow[]>();
  const unique = [...new Set(exerciseIds)];
  if (unique.length === 0) {
    return grouped;
  }

  const db = await getDatabase();
  const rows = await db.getAllAsync<MuscleLinkRow>(
    `SELECT em.exercise_id, em.role, mg.id, mg.slug, mg.name, mg.region, mg.body_view
     FROM exercise_muscles em
     JOIN muscle_groups mg ON mg.id = em.muscle_group_id
     WHERE em.exercise_id IN (${unique.map(() => '?').join(', ')})
     ORDER BY em.role DESC, mg.name COLLATE NOCASE`,
    ...unique,
  );

  for (const row of rows) {
    const list = grouped.get(row.exercise_id);
    if (list === undefined) {
      grouped.set(row.exercise_id, [row]);
    } else {
      list.push(row);
    }
  }
  return grouped;
}

function buildExercise(row: WorkoutExerciseRow, links: MuscleLinkRow[]): Exercise {
  return {
    id: row.exercise_id,
    name: row.exercise_name,
    description: row.exercise_description,
    equipment: row.equipment as Equipment,
    exerciseType: row.exercise_type as ExerciseType,
    isUnilateral: row.is_unilateral === 1,
    isCustom: row.is_custom === 1,
    primaryMuscles: links.filter((link) => link.role === 'primary').map(toMuscle),
    secondaryMuscles: links.filter((link) => link.role === 'secondary').map(toMuscle),
  };
}

const WORKOUT_EXERCISE_SELECT = `
  SELECT we.id, we.workout_id, we.exercise_id, we.position, we.notes,
         e.name AS exercise_name, e.description AS exercise_description,
         e.equipment, e.exercise_type, e.is_unilateral, e.is_custom
  FROM workout_exercises we
  JOIN exercises e ON e.id = we.exercise_id
`;

export async function getWorkout(workoutId: string): Promise<Workout | null> {
  const db = await getDatabase();

  const row = await db.getFirstAsync<WorkoutRow>(
    `SELECT id, split_day_id, name, date, started_at, finished_at, duration_seconds, status, notes
     FROM workouts WHERE id = ?`,
    workoutId,
  );
  if (row === null) {
    return null;
  }

  const exerciseRows = await db.getAllAsync<WorkoutExerciseRow>(
    `${WORKOUT_EXERCISE_SELECT} WHERE we.workout_id = ? ORDER BY we.position`,
    workoutId,
  );

  const setRows =
    exerciseRows.length === 0
      ? []
      : await db.getAllAsync<SetRow>(
          `SELECT id, workout_exercise_id, set_number, weight_kg, repetitions, rpe, rir, set_type, completed_at
           FROM exercise_sets
           WHERE workout_exercise_id IN (${exerciseRows.map(() => '?').join(', ')})
           ORDER BY set_number`,
          ...exerciseRows.map((entry) => entry.id),
        );

  const muscles = await loadMuscles(exerciseRows.map((entry) => entry.exercise_id));

  const exercises: WorkoutExerciseEntry[] = exerciseRows.map((entry) => ({
    id: entry.id,
    exerciseId: entry.exercise_id,
    exercise: buildExercise(entry, muscles.get(entry.exercise_id) ?? []),
    position: entry.position,
    notes: entry.notes,
    sets: setRows.filter((set) => set.workout_exercise_id === entry.id).map(toSet),
  }));

  return {
    id: row.id,
    splitDayId: row.split_day_id,
    name: row.name,
    date: row.date,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    durationSeconds: row.duration_seconds,
    status: row.status as WorkoutStatus,
    notes: row.notes,
    exercises,
  };
}

/** Treino em andamento, se houver. O app permite apenas um por vez. */
export async function getActiveWorkout(): Promise<Workout | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ id: string }>(
    "SELECT id FROM workouts WHERE status = 'in_progress' ORDER BY created_at DESC LIMIT 1",
  );
  return row === null ? null : getWorkout(row.id);
}

export interface StartWorkoutInput {
  /** Quando informado, os exercicios do dia da divisao sao copiados. */
  splitDayId?: string | null;
  name?: string | null;
  date?: DateKey;
}

export class ActiveWorkoutExistsError extends Error {
  constructor(public readonly workoutId: string) {
    super('Já existe um treino em andamento.');
    this.name = 'ActiveWorkoutExistsError';
  }
}

export async function startWorkout(input: StartWorkoutInput = {}): Promise<string> {
  const db = await getDatabase();

  const active = await db.getFirstAsync<{ id: string }>(
    "SELECT id FROM workouts WHERE status = 'in_progress' LIMIT 1",
  );
  if (active !== null) {
    throw new ActiveWorkoutExistsError(active.id);
  }

  const id = newId();
  const now = new Date();
  const nowIso = now.toISOString();
  const date = input.date ?? toDateKey(now);

  const dayId = input.splitDayId ?? null;
  let name = input.name?.trim() ?? null;

  const templateExercises =
    dayId === null
      ? []
      : await db.getAllAsync<{ exercise_id: string; position: number; notes: string | null }>(
          'SELECT exercise_id, position, notes FROM split_day_exercises WHERE split_day_id = ? ORDER BY position',
          dayId,
        );

  if (name === null && dayId !== null) {
    const day = await db.getFirstAsync<{ name: string }>('SELECT name FROM split_days WHERE id = ?', dayId);
    name = day?.name ?? null;
  }

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO workouts (id, split_day_id, name, date, started_at, finished_at, duration_seconds, status, notes, created_at)
       VALUES (?, ?, ?, ?, ?, NULL, NULL, 'in_progress', NULL, ?)`,
      id,
      dayId,
      name,
      date,
      nowIso,
      nowIso,
    );

    for (const template of templateExercises) {
      await db.runAsync(
        'INSERT INTO workout_exercises (id, workout_id, exercise_id, position, notes) VALUES (?, ?, ?, ?, ?)',
        newId(),
        id,
        template.exercise_id,
        template.position,
        template.notes,
      );
    }
  });

  return id;
}

export async function addExerciseToWorkout(workoutId: string, exerciseId: string): Promise<string> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ next: number }>(
    'SELECT COALESCE(MAX(position) + 1, 0) AS next FROM workout_exercises WHERE workout_id = ?',
    workoutId,
  );

  const id = newId();
  await db.runAsync(
    'INSERT INTO workout_exercises (id, workout_id, exercise_id, position, notes) VALUES (?, ?, ?, ?, NULL)',
    id,
    workoutId,
    exerciseId,
    row?.next ?? 0,
  );
  return id;
}

export async function removeWorkoutExercise(workoutExerciseId: string): Promise<void> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ workout_id: string; position: number }>(
    'SELECT workout_id, position FROM workout_exercises WHERE id = ?',
    workoutExerciseId,
  );
  if (row === null) {
    return;
  }

  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM workout_exercises WHERE id = ?', workoutExerciseId);
    await db.runAsync(
      'UPDATE workout_exercises SET position = position - 1 WHERE workout_id = ? AND position > ?',
      row.workout_id,
      row.position,
    );
  });
}

export interface LogSetInput {
  workoutExerciseId: string;
  weightKg?: number | null;
  repetitions?: number | null;
  rpe?: number | null;
  rir?: number | null;
  setType?: SetType;
}

/** Registra a proxima serie do exercicio dentro do treino. */
export async function logSet(input: LogSetInput): Promise<LoggedSet> {
  const db = await getDatabase();

  const row = await db.getFirstAsync<{ next: number }>(
    'SELECT COALESCE(MAX(set_number) + 1, 1) AS next FROM exercise_sets WHERE workout_exercise_id = ?',
    input.workoutExerciseId,
  );

  const id = newId();
  const setNumber = row?.next ?? 1;
  const completedAt = new Date().toISOString();

  const setType: SetType = input.setType ?? 'work';

  await db.runAsync(
    `INSERT INTO exercise_sets
       (id, workout_exercise_id, set_number, weight_kg, repetitions, rpe, rir, set_type, completed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    input.workoutExerciseId,
    setNumber,
    input.weightKg ?? null,
    input.repetitions ?? null,
    input.rpe ?? null,
    input.rir ?? null,
    setType,
    completedAt,
  );

  return {
    id,
    setNumber,
    weightKg: input.weightKg ?? null,
    repetitions: input.repetitions ?? null,
    rpe: input.rpe ?? null,
    rir: input.rir ?? null,
    setType,
    completedAt,
  };
}

export async function updateSet(
  setId: string,
  changes: Omit<LogSetInput, 'workoutExerciseId'>,
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE exercise_sets
        SET weight_kg = ?, repetitions = ?, rpe = ?, rir = ?, set_type = ?
      WHERE id = ?`,
    changes.weightKg ?? null,
    changes.repetitions ?? null,
    changes.rpe ?? null,
    changes.rir ?? null,
    changes.setType ?? 'work',
    setId,
  );
}

export async function deleteSet(setId: string): Promise<void> {
  const db = await getDatabase();

  const row = await db.getFirstAsync<{ workout_exercise_id: string; set_number: number }>(
    'SELECT workout_exercise_id, set_number FROM exercise_sets WHERE id = ?',
    setId,
  );
  if (row === null) {
    return;
  }

  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM exercise_sets WHERE id = ?', setId);
    // Renumera para as series seguirem 1, 2, 3 sem buracos.
    await db.runAsync(
      'UPDATE exercise_sets SET set_number = set_number - 1 WHERE workout_exercise_id = ? AND set_number > ?',
      row.workout_exercise_id,
      row.set_number,
    );
  });
}

export async function updateWorkoutNotes(workoutId: string, notes: string | null): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE workouts SET notes = ? WHERE id = ?', notes?.trim() ?? null, workoutId);
}

export async function finishWorkout(workoutId: string): Promise<void> {
  const db = await getDatabase();

  const row = await db.getFirstAsync<{ started_at: string | null }>(
    'SELECT started_at FROM workouts WHERE id = ?',
    workoutId,
  );

  const finishedAt = new Date();
  const started = row?.started_at === null || row?.started_at === undefined ? null : new Date(row.started_at);
  const duration =
    started === null ? null : Math.max(0, Math.round((finishedAt.getTime() - started.getTime()) / 1000));

  await db.runAsync(
    `UPDATE workouts
        SET status = 'completed', finished_at = ?, duration_seconds = ?
      WHERE id = ?`,
    finishedAt.toISOString(),
    duration,
    workoutId,
  );
}

/** Descarta um treino iniciado por engano, sem deixar lixo no historico. */
export async function discardWorkout(workoutId: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM workouts WHERE id = ?', workoutId);
}

export interface WorkoutHistoryFilter {
  from?: DateKey;
  to?: DateKey;
  limit?: number;
}

export async function listWorkoutSummaries(
  filter: WorkoutHistoryFilter = {},
): Promise<WorkoutSummary[]> {
  const db = await getDatabase();

  const conditions = ["w.status = 'completed'"];
  const params: (string | number)[] = [];

  if (filter.from !== undefined) {
    conditions.push('w.date >= ?');
    params.push(filter.from);
  }
  if (filter.to !== undefined) {
    conditions.push('w.date <= ?');
    params.push(filter.to);
  }

  const limit = filter.limit ?? 100;

  const rows = await db.getAllAsync<
    WorkoutRow & { exercise_count: number }
  >(
    `SELECT w.id, w.split_day_id, w.name, w.date, w.started_at, w.finished_at,
            w.duration_seconds, w.status, w.notes,
            (SELECT COUNT(*) FROM workout_exercises we WHERE we.workout_id = w.id) AS exercise_count
     FROM workouts w
     WHERE ${conditions.join(' AND ')}
     ORDER BY w.date DESC, w.created_at DESC
     LIMIT ?`,
    ...params,
    limit,
  );

  if (rows.length === 0) {
    return [];
  }

  // Uma consulta para todas as series dos treinos listados.
  const setRows = await db.getAllAsync<{
    workout_id: string;
    weight_kg: number | null;
    repetitions: number | null;
    set_type: string;
    is_unilateral: number;
  }>(
    `SELECT we.workout_id, s.weight_kg, s.repetitions, s.set_type, e.is_unilateral
     FROM exercise_sets s
     JOIN workout_exercises we ON we.id = s.workout_exercise_id
     JOIN exercises e ON e.id = we.exercise_id
     WHERE we.workout_id IN (${rows.map(() => '?').join(', ')})`,
    ...rows.map((row) => row.id),
  );

  const stats = new Map<string, { setCount: number; volume: number }>();
  for (const set of setRows) {
    const current = stats.get(set.workout_id) ?? { setCount: 0, volume: 0 };
    const setType = set.set_type as SetType;
    const volume = setVolume(
      { weightKg: set.weight_kg, repetitions: set.repetitions, setType },
      { isUnilateral: set.is_unilateral === 1 },
    );
    stats.set(set.workout_id, {
      setCount: current.setCount + (isWorkingSet(setType) ? 1 : 0),
      volume: current.volume + volume,
    });
  }

  return rows.map((row) => {
    const stat = stats.get(row.id) ?? { setCount: 0, volume: 0 };
    return {
      id: row.id,
      name: row.name,
      date: row.date,
      status: row.status as WorkoutStatus,
      durationSeconds: row.duration_seconds,
      exerciseCount: row.exercise_count,
      setCount: stat.setCount,
      totalVolumeKg: stat.volume,
    };
  });
}

/** Datas com treino concluido — entrada dos calculos de consistencia. */
export async function listTrainedDates(from?: DateKey, to?: DateKey): Promise<DateKey[]> {
  const db = await getDatabase();

  const conditions = ["status = 'completed'"];
  const params: string[] = [];

  if (from !== undefined) {
    conditions.push('date >= ?');
    params.push(from);
  }
  if (to !== undefined) {
    conditions.push('date <= ?');
    params.push(to);
  }

  const rows = await db.getAllAsync<{ date: string }>(
    `SELECT DISTINCT date FROM workouts WHERE ${conditions.join(' AND ')} ORDER BY date`,
    ...params,
  );

  return rows.map((row) => row.date);
}

/**
 * Ultimo desempenho registrado num exercicio, para mostrar antes das series
 * (CLAUDE.md 3.3). Ignora o treino atual.
 */
export async function getLastPerformance(
  exerciseId: string,
  excludeWorkoutId?: string,
): Promise<LastPerformance | null> {
  const db = await getDatabase();

  const row = await db.getFirstAsync<{
    workout_exercise_id: string;
    workout_id: string;
    date: string;
    is_unilateral: number;
  }>(
    `SELECT we.id AS workout_exercise_id, w.id AS workout_id, w.date, e.is_unilateral
     FROM workout_exercises we
     JOIN workouts w ON w.id = we.workout_id
     JOIN exercises e ON e.id = we.exercise_id
     WHERE we.exercise_id = ?
       AND w.status = 'completed'
       AND (? IS NULL OR w.id <> ?)
       AND EXISTS (SELECT 1 FROM exercise_sets s WHERE s.workout_exercise_id = we.id)
     ORDER BY w.date DESC, w.created_at DESC
     LIMIT 1`,
    exerciseId,
    excludeWorkoutId ?? null,
    excludeWorkoutId ?? null,
  );

  if (row === null) {
    return null;
  }

  const setRows = await db.getAllAsync<SetRow>(
    `SELECT id, workout_exercise_id, set_number, weight_kg, repetitions, rpe, rir, set_type, completed_at
     FROM exercise_sets WHERE workout_exercise_id = ? ORDER BY set_number`,
    row.workout_exercise_id,
  );

  return {
    workoutId: row.workout_id,
    date: row.date,
    sets: setRows.map(toSet),
    isUnilateral: row.is_unilateral === 1,
  };
}
