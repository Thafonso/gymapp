import type { DateKey } from '@/domain/dates';
import type { ExerciseFilter } from '@/repositories/exerciseRepository';

/** Chaves do TanStack Query em um lugar so, para invalidar sem errar o nome. */
export const queryKeys = {
  exercises: (filter: ExerciseFilter = {}) => ['exercises', filter] as const,
  exercise: (id: string) => ['exercise', id] as const,
  muscleGroups: () => ['muscle-groups'] as const,

  splits: () => ['splits'] as const,
  split: (id: string) => ['split', id] as const,
  activeSplit: () => ['split', 'active'] as const,

  activeWorkout: () => ['workout', 'active'] as const,
  workout: (id: string) => ['workout', id] as const,
  workoutHistory: (from?: DateKey, to?: DateKey) => ['workout-history', from ?? null, to ?? null] as const,
  trainedDates: (from?: DateKey, to?: DateKey) => ['trained-dates', from ?? null, to ?? null] as const,
  lastPerformance: (exerciseId: string, excludeWorkoutId?: string) =>
    ['last-performance', exerciseId, excludeWorkoutId ?? null] as const,

  preferences: () => ['preferences'] as const,
} as const;
