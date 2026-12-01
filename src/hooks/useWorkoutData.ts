import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { DateKey } from '@/domain/dates';
import {
  addExerciseToWorkout,
  deleteSet,
  discardWorkout,
  finishWorkout,
  getActiveWorkout,
  getLastPerformance,
  getWorkout,
  listTrainedDates,
  listWorkoutSummaries,
  logSet,
  removeWorkoutExercise,
  startWorkout,
  updateSet,
  updateWorkoutNotes,
  type LogSetInput,
  type StartWorkoutInput,
  type WorkoutHistoryFilter,
} from '@/repositories/workoutRepository';

import { queryKeys } from './queryKeys';

export function useActiveWorkout() {
  return useQuery({
    queryKey: queryKeys.activeWorkout(),
    queryFn: getActiveWorkout,
    // Durante o treino o estado muda a cada serie registrada.
    staleTime: 0,
  });
}

export function useWorkout(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.workout(id ?? ''),
    queryFn: () => getWorkout(id as string),
    enabled: id !== undefined && id !== '',
  });
}

export function useWorkoutHistory(filter: WorkoutHistoryFilter = {}) {
  return useQuery({
    queryKey: queryKeys.workoutHistory(filter.from, filter.to),
    queryFn: () => listWorkoutSummaries(filter),
  });
}

export function useTrainedDates(from?: DateKey, to?: DateKey) {
  return useQuery({
    queryKey: queryKeys.trainedDates(from, to),
    queryFn: () => listTrainedDates(from, to),
  });
}

export function useLastPerformance(exerciseId: string | undefined, excludeWorkoutId?: string) {
  return useQuery({
    queryKey: queryKeys.lastPerformance(exerciseId ?? '', excludeWorkoutId),
    queryFn: () => getLastPerformance(exerciseId as string, excludeWorkoutId),
    enabled: exerciseId !== undefined && exerciseId !== '',
  });
}

/**
 * Tudo que muda quando uma serie e registrada ou um treino termina.
 * Invalidamos em bloco: sao poucas consultas e evita estado desencontrado.
 */
function useInvalidateWorkouts() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.activeWorkout() });
    void queryClient.invalidateQueries({ queryKey: ['workout'] });
    void queryClient.invalidateQueries({ queryKey: ['workout-history'] });
    void queryClient.invalidateQueries({ queryKey: ['trained-dates'] });
    void queryClient.invalidateQueries({ queryKey: ['last-performance'] });
  };
}

export function useStartWorkout() {
  const invalidate = useInvalidateWorkouts();
  return useMutation({
    mutationFn: (input: StartWorkoutInput = {}) => startWorkout(input),
    onSuccess: invalidate,
  });
}

export function useFinishWorkout() {
  const invalidate = useInvalidateWorkouts();
  return useMutation({
    mutationFn: (workoutId: string) => finishWorkout(workoutId),
    onSuccess: invalidate,
  });
}

export function useDiscardWorkout() {
  const invalidate = useInvalidateWorkouts();
  return useMutation({
    mutationFn: (workoutId: string) => discardWorkout(workoutId),
    onSuccess: invalidate,
  });
}

export function useLogSet() {
  const invalidate = useInvalidateWorkouts();
  return useMutation({
    mutationFn: (input: LogSetInput) => logSet(input),
    onSuccess: invalidate,
  });
}

export function useUpdateSet() {
  const invalidate = useInvalidateWorkouts();
  return useMutation({
    mutationFn: (vars: { setId: string; changes: Omit<LogSetInput, 'workoutExerciseId'> }) =>
      updateSet(vars.setId, vars.changes),
    onSuccess: invalidate,
  });
}

export function useDeleteSet() {
  const invalidate = useInvalidateWorkouts();
  return useMutation({
    mutationFn: (setId: string) => deleteSet(setId),
    onSuccess: invalidate,
  });
}

export function useAddExerciseToWorkout() {
  const invalidate = useInvalidateWorkouts();
  return useMutation({
    mutationFn: (vars: { workoutId: string; exerciseId: string }) =>
      addExerciseToWorkout(vars.workoutId, vars.exerciseId),
    onSuccess: invalidate,
  });
}

export function useRemoveWorkoutExercise() {
  const invalidate = useInvalidateWorkouts();
  return useMutation({
    mutationFn: (workoutExerciseId: string) => removeWorkoutExercise(workoutExerciseId),
    onSuccess: invalidate,
  });
}

export function useUpdateWorkoutNotes() {
  const invalidate = useInvalidateWorkouts();
  return useMutation({
    mutationFn: (vars: { workoutId: string; notes: string | null }) =>
      updateWorkoutNotes(vars.workoutId, vars.notes),
    onSuccess: invalidate,
  });
}
