import type { SQLiteDatabase } from 'expo-sqlite';

import { CATALOG_EXERCISES, CATALOG_MUSCLES, catalogExerciseId } from '@/data/catalog';

/**
 * Suba este numero sempre que o catalogo em `src/data/catalog.ts` mudar.
 * Enquanto a versao gravada for igual, o seed nao roda de novo.
 */
export const CATALOG_VERSION = 2;

const CATALOG_VERSION_KEY = 'catalog_version';

/**
 * Insere (ou atualiza) musculos e exercicios do catalogo.
 *
 * Idempotente e conservador: exercicios criados pelo usuario nunca sao
 * tocados, e um exercicio do catalogo e ignorado se o usuario ja criou um
 * com o mesmo nome.
 */
export async function seedCatalog(db: SQLiteDatabase): Promise<void> {
  const stored = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?',
    CATALOG_VERSION_KEY,
  );

  if (stored !== null && Number(stored.value) === CATALOG_VERSION) {
    return;
  }

  await db.withTransactionAsync(async () => {
    for (const muscle of CATALOG_MUSCLES) {
      await db.runAsync(
        `INSERT INTO muscle_groups (id, slug, name, region, body_view)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT (id) DO UPDATE SET
           name = excluded.name,
           region = excluded.region,
           body_view = excluded.body_view`,
        muscle.slug,
        muscle.slug,
        muscle.name,
        muscle.region,
        muscle.bodyView,
      );
    }

    const now = new Date().toISOString();

    for (const exercise of CATALOG_EXERCISES) {
      const id = catalogExerciseId(exercise.slug);

      // Um exercicio proprio do usuario com o mesmo nome tem prioridade:
      // inserir o do catalogo quebraria o indice unico de nome.
      const clash = await db.getFirstAsync<{ id: string }>(
        'SELECT id FROM exercises WHERE name = ? COLLATE NOCASE AND id <> ?',
        exercise.name,
        id,
      );
      if (clash !== null) {
        continue;
      }

      await db.runAsync(
        `INSERT INTO exercises (id, name, description, equipment, exercise_type, is_unilateral, is_custom, created_at)
         VALUES (?, ?, NULL, ?, ?, ?, 0, ?)
         ON CONFLICT (id) DO UPDATE SET
           name = excluded.name,
           equipment = excluded.equipment,
           exercise_type = excluded.exercise_type,
           is_unilateral = excluded.is_unilateral`,
        id,
        exercise.name,
        exercise.equipment,
        exercise.type,
        exercise.unilateral === true ? 1 : 0,
        now,
      );

      await db.runAsync('DELETE FROM exercise_muscles WHERE exercise_id = ?', id);

      for (const slug of exercise.primary) {
        await db.runAsync(
          'INSERT INTO exercise_muscles (exercise_id, muscle_group_id, role) VALUES (?, ?, ?)',
          id,
          slug,
          'primary',
        );
      }

      for (const slug of exercise.secondary ?? []) {
        await db.runAsync(
          'INSERT INTO exercise_muscles (exercise_id, muscle_group_id, role) VALUES (?, ?, ?)',
          id,
          slug,
          'secondary',
        );
      }
    }

    await db.runAsync(
      `INSERT INTO settings (key, value) VALUES (?, ?)
       ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
      CATALOG_VERSION_KEY,
      String(CATALOG_VERSION),
    );
  });
}
