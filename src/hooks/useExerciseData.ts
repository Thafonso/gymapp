import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { MuscleRole } from '@/domain/exercise';
import {
  createCustomExercise,
  getExercise,
  listExercises,
  listExercisesForMuscle,
  listMuscleGroups,
  type CreateExerciseInput,
  type ExerciseFilter,
} from '@/repositories/exerciseRepository';

import { queryKeys } from './queryKeys';

export function useExercises(filter: ExerciseFilter = {}) {
  return useQuery({
    queryKey: queryKeys.exercises(filter),
    queryFn: () => listExercises(filter),
  });
}

export function useExercise(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.exercise(id ?? ''),
    queryFn: () => getExercise(id as string),
    enabled: id !== undefined && id !== '',
  });
}

export function useMuscleGroups() {
  return useQuery({
    queryKey: queryKeys.muscleGroups(),
    queryFn: listMuscleGroups,
    // O catalogo de musculos nao muda em tempo de execucao.
    staleTime: Infinity,
  });
}

export function useCreateExercise() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateExerciseInput) => createCustomExercise(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['exercises'] });
    },
  });
}

/** Exercicios que trabalham um musculo — usado ao tocar no mapa muscular. */
export function useExercisesForMuscle(muscleGroupId: string | undefined, role?: MuscleRole) {
  return useQuery({
    queryKey: ['exercises-for-muscle', muscleGroupId ?? '', role ?? null],
    queryFn: () => listExercisesForMuscle(muscleGroupId as string, role),
    enabled: muscleGroupId !== undefined && muscleGroupId !== '',
  });
}
