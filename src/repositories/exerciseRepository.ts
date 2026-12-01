/**
 * Acesso ao catalogo de exercicios e musculos no banco local.
 * Sem React e sem UI: so SQL e mapeamento para os tipos de dominio.
 */

import { getDatabase } from '@/db/client';
import { newId } from '@/db/ids';
import type {
  AnatomicalRegion,
  BodyView,
  Equipment,
  Exercise,
  ExerciseType,
  MuscleGroup,
  MuscleRole,
} from '@/domain/exercise';

interface ExerciseRow {
  id: string;
  name: string;
  description: string | null;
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

interface MuscleRow {
  id: string;
  slug: string;
  name: string;
  region: string;
  body_view: string;
}

function toMuscleGroup(row: MuscleRow): MuscleGroup {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    region: row.region as AnatomicalRegion,
    bodyView: row.body_view as BodyView,
  };
}

function toExercise(row: ExerciseRow, links: MuscleLinkRow[]): Exercise {
  const primaryMuscles: MuscleGroup[] = [];
  const secondaryMuscles: MuscleGroup[] = [];

  for (const link of links) {
    const muscle = toMuscleGroup(link);
    if ((link.role as MuscleRole) === 'primary') {
      primaryMuscles.push(muscle);
    } else {
      secondaryMuscles.push(muscle);
    }
  }

  return {
    id: row.id,
    name: row.name,
    description: row.description,
    equipment: row.equipment as Equipment,
    exerciseType: row.exercise_type as ExerciseType,
    isUnilateral: row.is_unilateral === 1,
    isCustom: row.is_custom === 1,
    primaryMuscles,
    secondaryMuscles,
  };
}

/** Carrega os vinculos de musculo dos exercicios informados, em uma consulta. */
async function loadMuscleLinks(exerciseIds: readonly string[]): Promise<Map<string, MuscleLinkRow[]>> {
  const byExercise = new Map<string, MuscleLinkRow[]>();
  if (exerciseIds.length === 0) {
    return byExercise;
  }

  const db = await getDatabase();
  const placeholders = exerciseIds.map(() => '?').join(', ');
  const rows = await db.getAllAsync<MuscleLinkRow>(
    `SELECT em.exercise_id, em.role, mg.id, mg.slug, mg.name, mg.region, mg.body_view
     FROM exercise_muscles em
     JOIN muscle_groups mg ON mg.id = em.muscle_group_id
     WHERE em.exercise_id IN (${placeholders})
     ORDER BY em.role DESC, mg.name COLLATE NOCASE`,
    ...exerciseIds,
  );

  for (const row of rows) {
    const list = byExercise.get(row.exercise_id);
    if (list === undefined) {
      byExercise.set(row.exercise_id, [row]);
    } else {
      list.push(row);
    }
  }

  return byExercise;
}

export interface ExerciseFilter {
  /** Busca por nome, sem diferenciar maiusculas. */
  search?: string;
  region?: AnatomicalRegion;
  equipment?: Equipment;
  /** Inclui exercicios arquivados pelo usuario. Padrao: nao. */
  includeArchived?: boolean;
}

export async function listExercises(filter: ExerciseFilter = {}): Promise<Exercise[]> {
  const db = await getDatabase();

  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (filter.includeArchived !== true) {
    conditions.push('e.archived_at IS NULL');
  }
  if (filter.search !== undefined && filter.search.trim() !== '') {
    conditions.push('e.name LIKE ? COLLATE NOCASE');
    params.push(`%${filter.search.trim()}%`);
  }
  if (filter.equipment !== undefined) {
    conditions.push('e.equipment = ?');
    params.push(filter.equipment);
  }
  if (filter.region !== undefined) {
    conditions.push(
      `EXISTS (
         SELECT 1 FROM exercise_muscles em
         JOIN muscle_groups mg ON mg.id = em.muscle_group_id
         WHERE em.exercise_id = e.id AND em.role = 'primary' AND mg.region = ?
       )`,
    );
    params.push(filter.region);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const rows = await db.getAllAsync<ExerciseRow>(
    `SELECT e.id, e.name, e.description, e.equipment, e.exercise_type, e.is_unilateral, e.is_custom
     FROM exercises e
     ${where}
     ORDER BY e.name COLLATE NOCASE`,
    ...params,
  );

  const links = await loadMuscleLinks(rows.map((row) => row.id));
  return rows.map((row) => toExercise(row, links.get(row.id) ?? []));
}

export async function getExercise(id: string): Promise<Exercise | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<ExerciseRow>(
    `SELECT id, name, description, equipment, exercise_type, is_unilateral, is_custom
     FROM exercises WHERE id = ?`,
    id,
  );

  if (row === null) {
    return null;
  }

  const links = await loadMuscleLinks([id]);
  return toExercise(row, links.get(id) ?? []);
}

export async function listMuscleGroups(): Promise<MuscleGroup[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<MuscleRow>(
    'SELECT id, slug, name, region, body_view FROM muscle_groups ORDER BY name COLLATE NOCASE',
  );
  return rows.map(toMuscleGroup);
}

/** Exercicios que trabalham um musculo — base da selecao no mapa muscular. */
export async function listExercisesForMuscle(
  muscleGroupId: string,
  role?: MuscleRole,
): Promise<Exercise[]> {
  const db = await getDatabase();
  const roleCondition = role === undefined ? '' : 'AND em.role = ?';
  const params: string[] = role === undefined ? [muscleGroupId] : [muscleGroupId, role];

  const rows = await db.getAllAsync<ExerciseRow>(
    `SELECT DISTINCT e.id, e.name, e.description, e.equipment, e.exercise_type, e.is_unilateral, e.is_custom
     FROM exercises e
     JOIN exercise_muscles em ON em.exercise_id = e.id
     WHERE em.muscle_group_id = ? ${roleCondition} AND e.archived_at IS NULL
     ORDER BY e.name COLLATE NOCASE`,
    ...params,
  );

  const links = await loadMuscleLinks(rows.map((row) => row.id));
  return rows.map((row) => toExercise(row, links.get(row.id) ?? []));
}

export interface CreateExerciseInput {
  name: string;
  description?: string | null;
  equipment: Equipment;
  exerciseType: ExerciseType;
  isUnilateral?: boolean;
  primaryMuscleIds: readonly string[];
  secondaryMuscleIds?: readonly string[];
}

export class DuplicateExerciseNameError extends Error {
  constructor(name: string) {
    super(`Já existe um exercício chamado "${name}".`);
    this.name = 'DuplicateExerciseNameError';
  }
}

export async function createCustomExercise(input: CreateExerciseInput): Promise<Exercise> {
  const name = input.name.trim();
  if (name === '') {
    throw new Error('O exercício precisa de um nome.');
  }
  if (input.primaryMuscleIds.length === 0) {
    throw new Error('Escolha pelo menos um músculo primário.');
  }

  const db = await getDatabase();

  const existing = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM exercises WHERE name = ? COLLATE NOCASE',
    name,
  );
  if (existing !== null) {
    throw new DuplicateExerciseNameError(name);
  }

  const id = newId();
  const secondary = (input.secondaryMuscleIds ?? []).filter(
    (muscleId) => !input.primaryMuscleIds.includes(muscleId),
  );

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO exercises (id, name, description, equipment, exercise_type, is_unilateral, is_custom, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 1, ?)`,
      id,
      name,
      input.description?.trim() ?? null,
      input.equipment,
      input.exerciseType,
      input.isUnilateral === true ? 1 : 0,
      new Date().toISOString(),
    );

    for (const muscleId of input.primaryMuscleIds) {
      await db.runAsync(
        'INSERT INTO exercise_muscles (exercise_id, muscle_group_id, role) VALUES (?, ?, ?)',
        id,
        muscleId,
        'primary',
      );
    }
    for (const muscleId of secondary) {
      await db.runAsync(
        'INSERT INTO exercise_muscles (exercise_id, muscle_group_id, role) VALUES (?, ?, ?)',
        id,
        muscleId,
        'secondary',
      );
    }
  });

  const created = await getExercise(id);
  if (created === null) {
    throw new Error('Não foi possível ler o exercício recém-criado.');
  }
  return created;
}

/**
 * Arquiva um exercicio do usuario. Nao apagamos de verdade porque ele pode
 * estar referenciado em treinos ja registrados.
 */
export async function archiveExercise(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE exercises SET archived_at = ? WHERE id = ? AND is_custom = 1', new Date().toISOString(), id);
}
