/** Consultas de historico por exercicio, base da aba Evolucao. */

import { getDatabase } from '@/db/client';
import type { DateKey } from '@/domain/dates';
import type { Equipment, ExerciseType } from '@/domain/exercise';
import type { ExerciseSession } from '@/domain/progression';
import type { SetType } from '@/domain/volume';
import type { LoggedSet } from '@/domain/workout';

interface SetRow {
  workout_id: string;
  date: string;
  id: string;
  set_number: number;
  weight_kg: number | null;
  repetitions: number | null;
  rpe: number | null;
  rir: number | null;
  set_type: string;
  completed_at: string | null;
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

export interface ExerciseHistory {
  exerciseId: string;
  name: string;
  isUnilateral: boolean;
  sessions: ExerciseSession[];
}

export interface HistoryFilter {
  from?: DateKey;
  to?: DateKey;
}

/**
 * Todas as sessoes concluidas em que o exercicio aparece, com as series.
 * Um exercicio repetido no mesmo treino cai na mesma sessao.
 */
export async function getExerciseHistory(
  exerciseId: string,
  filter: HistoryFilter = {},
): Promise<ExerciseHistory | null> {
  const db = await getDatabase();

  const exercise = await db.getFirstAsync<{ id: string; name: string; is_unilateral: number }>(
    'SELECT id, name, is_unilateral FROM exercises WHERE id = ?',
    exerciseId,
  );
  if (exercise === null) {
    return null;
  }

  const conditions = ["w.status = 'completed'", 'we.exercise_id = ?'];
  const params: (string | number)[] = [exerciseId];

  if (filter.from !== undefined) {
    conditions.push('w.date >= ?');
    params.push(filter.from);
  }
  if (filter.to !== undefined) {
    conditions.push('w.date <= ?');
    params.push(filter.to);
  }

  const rows = await db.getAllAsync<SetRow>(
    `SELECT w.id AS workout_id, w.date,
            s.id, s.set_number, s.weight_kg, s.repetitions, s.rpe, s.rir, s.set_type, s.completed_at
     FROM exercise_sets s
     JOIN workout_exercises we ON we.id = s.workout_exercise_id
     JOIN workouts w ON w.id = we.workout_id
     WHERE ${conditions.join(' AND ')}
     ORDER BY w.date, we.position, s.set_number`,
    ...params,
  );

  const byWorkout = new Map<string, ExerciseSession>();
  for (const row of rows) {
    const existing = byWorkout.get(row.workout_id);
    if (existing === undefined) {
      byWorkout.set(row.workout_id, {
        workoutId: row.workout_id,
        date: row.date,
        sets: [toSet(row)],
      });
    } else {
      existing.sets.push(toSet(row));
    }
  }

  return {
    exerciseId: exercise.id,
    name: exercise.name,
    isUnilateral: exercise.is_unilateral === 1,
    sessions: [...byWorkout.values()],
  };
}

export interface TrainedExercise {
  id: string;
  name: string;
  equipment: Equipment;
  exerciseType: ExerciseType;
  isUnilateral: boolean;
  sessionCount: number;
  lastDate: DateKey;
  /** Musculos primarios, so os nomes, para a linha de apoio da lista. */
  primaryMuscles: string;
}

/** Exercicios com pelo menos uma sessao concluida no periodo. */
export async function listTrainedExercises(filter: HistoryFilter = {}): Promise<TrainedExercise[]> {
  const db = await getDatabase();

  const conditions = ["w.status = 'completed'"];
  const params: string[] = [];

  if (filter.from !== undefined) {
    conditions.push('w.date >= ?');
    params.push(filter.from);
  }
  if (filter.to !== undefined) {
    conditions.push('w.date <= ?');
    params.push(filter.to);
  }

  const rows = await db.getAllAsync<{
    id: string;
    name: string;
    equipment: string;
    exercise_type: string;
    is_unilateral: number;
    session_count: number;
    last_date: string;
    primary_muscles: string | null;
  }>(
    `SELECT e.id, e.name, e.equipment, e.exercise_type, e.is_unilateral,
            COUNT(DISTINCT w.id) AS session_count,
            MAX(w.date) AS last_date,
            (SELECT GROUP_CONCAT(mg.name, ', ')
               FROM exercise_muscles em
               JOIN muscle_groups mg ON mg.id = em.muscle_group_id
              WHERE em.exercise_id = e.id AND em.role = 'primary') AS primary_muscles
     FROM exercises e
     JOIN workout_exercises we ON we.exercise_id = e.id
     JOIN workouts w ON w.id = we.workout_id
     WHERE ${conditions.join(' AND ')}
       AND EXISTS (SELECT 1 FROM exercise_sets s WHERE s.workout_exercise_id = we.id)
     GROUP BY e.id
     ORDER BY last_date DESC, e.name COLLATE NOCASE`,
    ...params,
  );

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    equipment: row.equipment as Equipment,
    exerciseType: row.exercise_type as ExerciseType,
    isUnilateral: row.is_unilateral === 1,
    sessionCount: row.session_count,
    lastDate: row.last_date,
    primaryMuscles: row.primary_muscles ?? '',
  }));
}

/** Volume por dia no periodo, para o grafico da aba Evolucao. */
export async function getDailyVolume(
  filter: HistoryFilter = {},
): Promise<{ date: DateKey; volumeKg: number }[]> {
  const db = await getDatabase();

  const conditions = ["w.status = 'completed'", "s.set_type <> 'warmup'"];
  const params: string[] = [];

  if (filter.from !== undefined) {
    conditions.push('w.date >= ?');
    params.push(filter.from);
  }
  if (filter.to !== undefined) {
    conditions.push('w.date <= ?');
    params.push(filter.to);
  }

  const rows = await db.getAllAsync<{ date: string; volume: number | null }>(
    `SELECT w.date,
            SUM(COALESCE(s.weight_kg, 0) * COALESCE(s.repetitions, 0)
                * (CASE WHEN e.is_unilateral = 1 THEN 2 ELSE 1 END)) AS volume
     FROM exercise_sets s
     JOIN workout_exercises we ON we.id = s.workout_exercise_id
     JOIN workouts w ON w.id = we.workout_id
     JOIN exercises e ON e.id = we.exercise_id
     WHERE ${conditions.join(' AND ')}
     GROUP BY w.date
     ORDER BY w.date`,
    ...params,
  );

  return rows.map((row) => ({ date: row.date, volumeKg: row.volume ?? 0 }));
}
