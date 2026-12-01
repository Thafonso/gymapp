/** Acesso as divisoes de treino e aos exercicios de cada dia. */

import { getDatabase } from '@/db/client';
import { newId } from '@/db/ids';
import type {
  AnatomicalRegion,
  BodyView,
  Equipment,
  Exercise,
  ExerciseType,
  MuscleGroup,
} from '@/domain/exercise';
import type { SplitDay, SplitDayExercise, SplitSummary, WorkoutSplit } from '@/domain/workout';

interface SplitRow {
  id: string;
  name: string;
  description: string | null;
  is_active: number;
}

interface SplitSummaryRow extends SplitRow {
  day_count: number;
  exercise_count: number;
}

interface DayRow {
  id: string;
  name: string;
  position: number;
  notes: string | null;
}

interface DayExerciseRow {
  id: string;
  split_day_id: string;
  exercise_id: string;
  position: number;
  target_sets: number | null;
  target_reps: string | null;
  rest_seconds: number | null;
  notes: string | null;
  exercise_name: string;
  exercise_description: string | null;
  equipment: string;
  exercise_type: string;
  is_unilateral: number;
  is_custom: number;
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

async function loadMuscles(exerciseIds: readonly string[]): Promise<Map<string, MuscleLinkRow[]>> {
  const grouped = new Map<string, MuscleLinkRow[]>();
  if (exerciseIds.length === 0) {
    return grouped;
  }

  const db = await getDatabase();
  const unique = [...new Set(exerciseIds)];
  const placeholders = unique.map(() => '?').join(', ');
  const rows = await db.getAllAsync<MuscleLinkRow>(
    `SELECT em.exercise_id, em.role, mg.id, mg.slug, mg.name, mg.region, mg.body_view
     FROM exercise_muscles em
     JOIN muscle_groups mg ON mg.id = em.muscle_group_id
     WHERE em.exercise_id IN (${placeholders})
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

function buildExercise(row: DayExerciseRow, links: MuscleLinkRow[]): Exercise {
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

export async function listSplits(): Promise<SplitSummary[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<SplitSummaryRow>(
    `SELECT s.id, s.name, s.description, s.is_active,
            (SELECT COUNT(*) FROM split_days d WHERE d.split_id = s.id) AS day_count,
            (SELECT COUNT(*) FROM split_day_exercises de
               JOIN split_days d ON d.id = de.split_day_id
              WHERE d.split_id = s.id) AS exercise_count
     FROM workout_splits s
     ORDER BY s.is_active DESC, s.created_at DESC`,
  );

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    isActive: row.is_active === 1,
    dayCount: row.day_count,
    exerciseCount: row.exercise_count,
  }));
}

export async function getSplit(splitId: string): Promise<WorkoutSplit | null> {
  const db = await getDatabase();

  const split = await db.getFirstAsync<SplitRow>(
    'SELECT id, name, description, is_active FROM workout_splits WHERE id = ?',
    splitId,
  );
  if (split === null) {
    return null;
  }

  const dayRows = await db.getAllAsync<DayRow>(
    'SELECT id, name, position, notes FROM split_days WHERE split_id = ? ORDER BY position',
    splitId,
  );

  const exerciseRows =
    dayRows.length === 0
      ? []
      : await db.getAllAsync<DayExerciseRow>(
          `SELECT de.id, de.split_day_id, de.exercise_id, de.position, de.target_sets,
                  de.target_reps, de.rest_seconds, de.notes,
                  e.name AS exercise_name, e.description AS exercise_description,
                  e.equipment, e.exercise_type, e.is_unilateral, e.is_custom
           FROM split_day_exercises de
           JOIN exercises e ON e.id = de.exercise_id
           WHERE de.split_day_id IN (${dayRows.map(() => '?').join(', ')})
           ORDER BY de.position`,
          ...dayRows.map((day) => day.id),
        );

  const muscles = await loadMuscles(exerciseRows.map((row) => row.exercise_id));

  const days: SplitDay[] = dayRows.map((day) => ({
    id: day.id,
    name: day.name,
    position: day.position,
    notes: day.notes,
    exercises: exerciseRows
      .filter((row) => row.split_day_id === day.id)
      .map<SplitDayExercise>((row) => ({
        id: row.id,
        exerciseId: row.exercise_id,
        exercise: buildExercise(row, muscles.get(row.exercise_id) ?? []),
        position: row.position,
        targetSets: row.target_sets,
        targetReps: row.target_reps,
        restSeconds: row.rest_seconds,
        notes: row.notes,
      })),
  }));

  return {
    id: split.id,
    name: split.name,
    description: split.description,
    isActive: split.is_active === 1,
    days,
  };
}

export interface CreateSplitInput {
  name: string;
  description?: string | null;
  dayNames: readonly string[];
  /** Torna esta a divisao ativa, desativando as outras. */
  makeActive?: boolean;
}

export async function createSplit(input: CreateSplitInput): Promise<string> {
  const name = input.name.trim();
  if (name === '') {
    throw new Error('A divisão precisa de um nome.');
  }

  const dayNames = input.dayNames.map((day) => day.trim()).filter((day) => day !== '');
  if (dayNames.length === 0) {
    throw new Error('A divisão precisa de pelo menos um treino.');
  }

  const db = await getDatabase();
  const id = newId();
  const now = new Date().toISOString();

  await db.withTransactionAsync(async () => {
    if (input.makeActive !== false) {
      await db.runAsync('UPDATE workout_splits SET is_active = 0');
    }

    await db.runAsync(
      `INSERT INTO workout_splits (id, name, description, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      id,
      name,
      input.description?.trim() ?? null,
      input.makeActive === false ? 0 : 1,
      now,
      now,
    );

    for (const [index, dayName] of dayNames.entries()) {
      await db.runAsync(
        'INSERT INTO split_days (id, split_id, name, position, notes) VALUES (?, ?, ?, ?, NULL)',
        newId(),
        id,
        dayName,
        index,
      );
    }
  });

  return id;
}

export async function setSplitActive(splitId: string): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE workout_splits SET is_active = 0');
    await db.runAsync(
      'UPDATE workout_splits SET is_active = 1, updated_at = ? WHERE id = ?',
      new Date().toISOString(),
      splitId,
    );
  });
}

export async function deleteSplit(splitId: string): Promise<void> {
  const db = await getDatabase();
  // Treinos ja realizados sobrevivem: a FK de workouts usa ON DELETE SET NULL.
  await db.runAsync('DELETE FROM workout_splits WHERE id = ?', splitId);
}

export async function renameSplit(splitId: string, name: string, description?: string | null): Promise<void> {
  const trimmed = name.trim();
  if (trimmed === '') {
    throw new Error('A divisão precisa de um nome.');
  }
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE workout_splits SET name = ?, description = ?, updated_at = ? WHERE id = ?',
    trimmed,
    description?.trim() ?? null,
    new Date().toISOString(),
    splitId,
  );
}

export async function addDay(splitId: string, name: string): Promise<string> {
  const trimmed = name.trim();
  if (trimmed === '') {
    throw new Error('O treino precisa de um nome.');
  }

  const db = await getDatabase();
  const row = await db.getFirstAsync<{ next: number }>(
    'SELECT COALESCE(MAX(position) + 1, 0) AS next FROM split_days WHERE split_id = ?',
    splitId,
  );

  const id = newId();
  await db.runAsync(
    'INSERT INTO split_days (id, split_id, name, position, notes) VALUES (?, ?, ?, ?, NULL)',
    id,
    splitId,
    trimmed,
    row?.next ?? 0,
  );
  return id;
}

export async function removeDay(dayId: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM split_days WHERE id = ?', dayId);
}

export interface AddDayExerciseInput {
  splitDayId: string;
  exerciseId: string;
  targetSets?: number | null;
  targetReps?: string | null;
  restSeconds?: number | null;
  notes?: string | null;
}

export async function addExerciseToDay(input: AddDayExerciseInput): Promise<string> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ next: number }>(
    'SELECT COALESCE(MAX(position) + 1, 0) AS next FROM split_day_exercises WHERE split_day_id = ?',
    input.splitDayId,
  );

  const id = newId();
  await db.runAsync(
    `INSERT INTO split_day_exercises
       (id, split_day_id, exercise_id, position, target_sets, target_reps, rest_seconds, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    input.splitDayId,
    input.exerciseId,
    row?.next ?? 0,
    input.targetSets ?? null,
    input.targetReps?.trim() ?? null,
    input.restSeconds ?? null,
    input.notes?.trim() ?? null,
  );
  return id;
}

export async function updateDayExercise(
  dayExerciseId: string,
  changes: Pick<AddDayExerciseInput, 'targetSets' | 'targetReps' | 'restSeconds' | 'notes'>,
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE split_day_exercises
        SET target_sets = ?, target_reps = ?, rest_seconds = ?, notes = ?
      WHERE id = ?`,
    changes.targetSets ?? null,
    changes.targetReps?.trim() ?? null,
    changes.restSeconds ?? null,
    changes.notes?.trim() ?? null,
    dayExerciseId,
  );
}

export async function removeExerciseFromDay(dayExerciseId: string): Promise<void> {
  const db = await getDatabase();

  const row = await db.getFirstAsync<{ split_day_id: string; position: number }>(
    'SELECT split_day_id, position FROM split_day_exercises WHERE id = ?',
    dayExerciseId,
  );
  if (row === null) {
    return;
  }

  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM split_day_exercises WHERE id = ?', dayExerciseId);
    // Fecha o buraco para manter as posicoes contiguas (0, 1, 2, ...).
    await db.runAsync(
      'UPDATE split_day_exercises SET position = position - 1 WHERE split_day_id = ? AND position > ?',
      row.split_day_id,
      row.position,
    );
  });
}

/**
 * Troca dois exercicios de posicao dentro do dia.
 *
 * Passa por uma posicao temporaria negativa porque `(split_day_id, position)`
 * e unico: escrever direto violaria a constraint no meio da troca.
 */
export async function swapDayExercises(firstId: string, secondId: string): Promise<void> {
  const db = await getDatabase();

  const rows = await db.getAllAsync<{ id: string; split_day_id: string; position: number }>(
    'SELECT id, split_day_id, position FROM split_day_exercises WHERE id IN (?, ?)',
    firstId,
    secondId,
  );
  if (rows.length !== 2) {
    return;
  }

  const [a, b] = rows as [typeof rows[0], typeof rows[1]];
  if (a === undefined || b === undefined || a.split_day_id !== b.split_day_id) {
    return;
  }

  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE split_day_exercises SET position = -1 WHERE id = ?', a.id);
    await db.runAsync('UPDATE split_day_exercises SET position = ? WHERE id = ?', a.position, b.id);
    await db.runAsync('UPDATE split_day_exercises SET position = ? WHERE id = ?', b.position, a.id);
  });
}

export async function getActiveSplit(): Promise<WorkoutSplit | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM workout_splits WHERE is_active = 1 LIMIT 1',
  );
  return row === null ? null : getSplit(row.id);
}
