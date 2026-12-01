/**
 * Migracoes do banco local (SQLite no dispositivo).
 *
 * Cada entrada e aplicada uma unica vez, em ordem, e a versao aplicada fica
 * em `PRAGMA user_version`. Nunca editar uma migracao ja publicada: adicionar
 * uma nova no fim da lista.
 */
export interface Migration {
  version: number;
  name: string;
  statements: string[];
}

export const MIGRATIONS: readonly Migration[] = [
  {
    version: 1,
    name: 'estrutura inicial',
    statements: [
      `CREATE TABLE muscle_groups (
        id TEXT PRIMARY KEY NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        region TEXT NOT NULL,
        body_view TEXT NOT NULL CHECK (body_view IN ('front', 'back', 'both'))
      )`,

      `CREATE TABLE exercises (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        equipment TEXT NOT NULL,
        exercise_type TEXT NOT NULL,
        is_unilateral INTEGER NOT NULL DEFAULT 0 CHECK (is_unilateral IN (0, 1)),
        -- 0 = catalogo que acompanha o app, 1 = criado pelo usuario
        is_custom INTEGER NOT NULL DEFAULT 0 CHECK (is_custom IN (0, 1)),
        archived_at TEXT,
        created_at TEXT NOT NULL
      )`,
      `CREATE UNIQUE INDEX ix_exercises_name ON exercises (name COLLATE NOCASE)`,

      `CREATE TABLE exercise_muscles (
        exercise_id TEXT NOT NULL REFERENCES exercises (id) ON DELETE CASCADE,
        muscle_group_id TEXT NOT NULL REFERENCES muscle_groups (id) ON DELETE CASCADE,
        role TEXT NOT NULL CHECK (role IN ('primary', 'secondary')),
        PRIMARY KEY (exercise_id, muscle_group_id)
      )`,
      `CREATE INDEX ix_exercise_muscles_muscle ON exercise_muscles (muscle_group_id)`,

      `CREATE TABLE workout_splits (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`,

      // Um dia da divisao (o "treino A", "Push"): e o modelo, nao a sessao.
      `CREATE TABLE split_days (
        id TEXT PRIMARY KEY NOT NULL,
        split_id TEXT NOT NULL REFERENCES workout_splits (id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        position INTEGER NOT NULL CHECK (position >= 0),
        notes TEXT,
        UNIQUE (split_id, position)
      )`,
      `CREATE INDEX ix_split_days_split ON split_days (split_id)`,

      `CREATE TABLE split_day_exercises (
        id TEXT PRIMARY KEY NOT NULL,
        split_day_id TEXT NOT NULL REFERENCES split_days (id) ON DELETE CASCADE,
        exercise_id TEXT NOT NULL REFERENCES exercises (id) ON DELETE RESTRICT,
        position INTEGER NOT NULL CHECK (position >= 0),
        target_sets INTEGER CHECK (target_sets IS NULL OR target_sets > 0),
        target_reps TEXT,
        rest_seconds INTEGER CHECK (rest_seconds IS NULL OR rest_seconds >= 0),
        notes TEXT,
        UNIQUE (split_day_id, position)
      )`,
      `CREATE INDEX ix_split_day_exercises_day ON split_day_exercises (split_day_id)`,

      // Sessao de treino efetivamente realizada (ou em andamento).
      `CREATE TABLE workouts (
        id TEXT PRIMARY KEY NOT NULL,
        split_day_id TEXT REFERENCES split_days (id) ON DELETE SET NULL,
        name TEXT,
        date TEXT NOT NULL,
        started_at TEXT,
        finished_at TEXT,
        duration_seconds INTEGER CHECK (duration_seconds IS NULL OR duration_seconds >= 0),
        status TEXT NOT NULL CHECK (status IN ('in_progress', 'completed', 'discarded')),
        notes TEXT,
        created_at TEXT NOT NULL
      )`,
      `CREATE INDEX ix_workouts_date ON workouts (date)`,
      `CREATE INDEX ix_workouts_status ON workouts (status)`,

      `CREATE TABLE workout_exercises (
        id TEXT PRIMARY KEY NOT NULL,
        workout_id TEXT NOT NULL REFERENCES workouts (id) ON DELETE CASCADE,
        exercise_id TEXT NOT NULL REFERENCES exercises (id) ON DELETE RESTRICT,
        position INTEGER NOT NULL CHECK (position >= 0),
        notes TEXT,
        UNIQUE (workout_id, position)
      )`,
      `CREATE INDEX ix_workout_exercises_workout ON workout_exercises (workout_id)`,
      `CREATE INDEX ix_workout_exercises_exercise ON workout_exercises (exercise_id)`,

      `CREATE TABLE exercise_sets (
        id TEXT PRIMARY KEY NOT NULL,
        workout_exercise_id TEXT NOT NULL REFERENCES workout_exercises (id) ON DELETE CASCADE,
        set_number INTEGER NOT NULL CHECK (set_number >= 1),
        weight_kg REAL CHECK (weight_kg IS NULL OR weight_kg >= 0),
        repetitions INTEGER CHECK (repetitions IS NULL OR repetitions >= 0),
        rpe REAL CHECK (rpe IS NULL OR (rpe >= 1 AND rpe <= 10)),
        rir INTEGER CHECK (rir IS NULL OR (rir >= 0 AND rir <= 10)),
        is_warmup INTEGER NOT NULL DEFAULT 0 CHECK (is_warmup IN (0, 1)),
        completed_at TEXT,
        UNIQUE (workout_exercise_id, set_number)
      )`,
      `CREATE INDEX ix_exercise_sets_workout_exercise ON exercise_sets (workout_exercise_id)`,

      // Preferencias simples em chave/valor (meta semanal, dias planejados).
      `CREATE TABLE settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      )`,
    ],
  },

  {
    version: 2,
    name: 'tipo de serie (feeder, work, top)',
    statements: [
      // O SQLite nao troca uma coluna no lugar, entao a tabela e reconstruida.
      // `is_warmup` vira `set_type`: aquecimento continua aquecimento e todo
      // o resto passa a contar como serie de trabalho.
      `CREATE TABLE exercise_sets_v2 (
        id TEXT PRIMARY KEY NOT NULL,
        workout_exercise_id TEXT NOT NULL REFERENCES workout_exercises (id) ON DELETE CASCADE,
        set_number INTEGER NOT NULL CHECK (set_number >= 1),
        weight_kg REAL CHECK (weight_kg IS NULL OR weight_kg >= 0),
        repetitions INTEGER CHECK (repetitions IS NULL OR repetitions >= 0),
        rpe REAL CHECK (rpe IS NULL OR (rpe >= 1 AND rpe <= 10)),
        rir INTEGER CHECK (rir IS NULL OR (rir >= 0 AND rir <= 10)),
        set_type TEXT NOT NULL DEFAULT 'work'
          CHECK (set_type IN ('warmup', 'feeder', 'work', 'top')),
        completed_at TEXT,
        UNIQUE (workout_exercise_id, set_number)
      )`,

      `INSERT INTO exercise_sets_v2
         (id, workout_exercise_id, set_number, weight_kg, repetitions, rpe, rir, set_type, completed_at)
       SELECT id, workout_exercise_id, set_number, weight_kg, repetitions, rpe, rir,
              CASE WHEN is_warmup = 1 THEN 'warmup' ELSE 'work' END,
              completed_at
       FROM exercise_sets`,

      `DROP TABLE exercise_sets`,
      `ALTER TABLE exercise_sets_v2 RENAME TO exercise_sets`,
      `CREATE INDEX ix_exercise_sets_workout_exercise ON exercise_sets (workout_exercise_id)`,
    ],
  },
];

export const LATEST_VERSION = MIGRATIONS.reduce(
  (highest, migration) => Math.max(highest, migration.version),
  0,
);
