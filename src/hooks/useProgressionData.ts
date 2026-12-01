import { useQuery } from '@tanstack/react-query';

import type { DateKey } from '@/domain/dates';
import {
  getDailyVolume,
  getExerciseHistory,
  listTrainedExercises,
  type HistoryFilter,
} from '@/repositories/progressionRepository';

const keys = {
  exerciseHistory: (exerciseId: string, from?: DateKey, to?: DateKey) =>
    ['exercise-history', exerciseId, from ?? null, to ?? null] as const,
  trainedExercises: (from?: DateKey, to?: DateKey) =>
    ['trained-exercises', from ?? null, to ?? null] as const,
  dailyVolume: (from?: DateKey, to?: DateKey) => ['daily-volume', from ?? null, to ?? null] as const,
};

export function useExerciseHistory(exerciseId: string | undefined, filter: HistoryFilter = {}) {
  return useQuery({
    queryKey: keys.exerciseHistory(exerciseId ?? '', filter.from, filter.to),
    queryFn: () => getExerciseHistory(exerciseId as string, filter),
    enabled: exerciseId !== undefined && exerciseId !== '',
  });
}

export function useTrainedExercises(filter: HistoryFilter = {}) {
  return useQuery({
    queryKey: keys.trainedExercises(filter.from, filter.to),
    queryFn: () => listTrainedExercises(filter),
  });
}

export function useDailyVolume(filter: HistoryFilter = {}) {
  return useQuery({
    queryKey: keys.dailyVolume(filter.from, filter.to),
    queryFn: () => getDailyVolume(filter),
  });
}
