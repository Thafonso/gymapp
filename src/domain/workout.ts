/** Tipos de divisoes, sessoes de treino e series registradas. */

import type { DateKey } from './dates';
import type { Exercise } from './exercise';
import type { PerformedSet } from './volume';

export type WorkoutStatus = 'in_progress' | 'completed' | 'discarded';

// ---------------------------------------------------------------- Divisoes

export interface SplitDayExercise {
  id: string;
  exerciseId: string;
  exercise: Exercise;
  position: number;
  targetSets: number | null;
  /** Faixa alvo em texto livre, ex.: "8-10". */
  targetReps: string | null;
  restSeconds: number | null;
  notes: string | null;
}

/** Um treino da divisao: o "A", o "Push". E o modelo, nao a sessao. */
export interface SplitDay {
  id: string;
  name: string;
  position: number;
  notes: string | null;
  exercises: SplitDayExercise[];
}

export interface WorkoutSplit {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  days: SplitDay[];
}

export interface SplitSummary {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  dayCount: number;
  exerciseCount: number;
}

// ------------------------------------------------------------- Sessao real

export interface LoggedSet extends PerformedSet {
  id: string;
  setNumber: number;
  completedAt: string | null;
}

export interface WorkoutExerciseEntry {
  id: string;
  exerciseId: string;
  exercise: Exercise;
  position: number;
  notes: string | null;
  sets: LoggedSet[];
}

export interface Workout {
  id: string;
  splitDayId: string | null;
  name: string | null;
  date: DateKey;
  startedAt: string | null;
  finishedAt: string | null;
  durationSeconds: number | null;
  status: WorkoutStatus;
  notes: string | null;
  exercises: WorkoutExerciseEntry[];
}

export interface WorkoutSummary {
  id: string;
  name: string | null;
  date: DateKey;
  status: WorkoutStatus;
  durationSeconds: number | null;
  exerciseCount: number;
  /** Series de trabalho (work e top); aquecimento e feeder ficam de fora. */
  setCount: number;
  totalVolumeKg: number;
}

/**
 * Desempenho anterior num exercicio, mostrado ao iniciar as series
 * (CLAUDE.md 3.3).
 */
export interface LastPerformance {
  workoutId: string;
  date: DateKey;
  sets: LoggedSet[];
  isUnilateral: boolean;
}

export const WORKOUT_STATUS_LABELS: Record<WorkoutStatus, string> = {
  in_progress: 'Em andamento',
  completed: 'Concluído',
  discarded: 'Descartado',
};
