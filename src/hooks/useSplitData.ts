import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  addDay,
  addExerciseToDay,
  createSplit,
  deleteSplit,
  getActiveSplit,
  getSplit,
  listSplits,
  removeExerciseFromDay,
  renameSplit,
  setSplitActive,
  swapDayExercises,
  updateDayExercise,
  type AddDayExerciseInput,
  type CreateSplitInput,
} from '@/repositories/splitRepository';

import { queryKeys } from './queryKeys';

export function useSplits() {
  return useQuery({ queryKey: queryKeys.splits(), queryFn: listSplits });
}

export function useSplit(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.split(id ?? ''),
    queryFn: () => getSplit(id as string),
    enabled: id !== undefined && id !== '',
  });
}

export function useActiveSplit() {
  return useQuery({ queryKey: queryKeys.activeSplit(), queryFn: getActiveSplit });
}

/** Invalida tudo que depende de divisoes: lista, detalhe e divisao ativa. */
function useInvalidateSplits() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.splits() });
    void queryClient.invalidateQueries({ queryKey: queryKeys.activeSplit() });
    void queryClient.invalidateQueries({ queryKey: ['split'] });
  };
}

export function useCreateSplit() {
  const invalidate = useInvalidateSplits();
  return useMutation({
    mutationFn: (input: CreateSplitInput) => createSplit(input),
    onSuccess: invalidate,
  });
}

export function useRenameSplit() {
  const invalidate = useInvalidateSplits();
  return useMutation({
    mutationFn: (vars: { splitId: string; name: string; description?: string | null }) =>
      renameSplit(vars.splitId, vars.name, vars.description),
    onSuccess: invalidate,
  });
}

export function useDeleteSplit() {
  const invalidate = useInvalidateSplits();
  return useMutation({
    mutationFn: (splitId: string) => deleteSplit(splitId),
    onSuccess: invalidate,
  });
}

export function useSetSplitActive() {
  const invalidate = useInvalidateSplits();
  return useMutation({
    mutationFn: (splitId: string) => setSplitActive(splitId),
    onSuccess: invalidate,
  });
}

export function useAddDay() {
  const invalidate = useInvalidateSplits();
  return useMutation({
    mutationFn: (vars: { splitId: string; name: string }) => addDay(vars.splitId, vars.name),
    onSuccess: invalidate,
  });
}

export function useAddExerciseToDay() {
  const invalidate = useInvalidateSplits();
  return useMutation({
    mutationFn: (input: AddDayExerciseInput) => addExerciseToDay(input),
    onSuccess: invalidate,
  });
}

export function useUpdateDayExercise() {
  const invalidate = useInvalidateSplits();
  return useMutation({
    mutationFn: (vars: {
      dayExerciseId: string;
      changes: Pick<AddDayExerciseInput, 'targetSets' | 'targetReps' | 'restSeconds' | 'notes'>;
    }) => updateDayExercise(vars.dayExerciseId, vars.changes),
    onSuccess: invalidate,
  });
}

export function useRemoveExerciseFromDay() {
  const invalidate = useInvalidateSplits();
  return useMutation({
    mutationFn: (dayExerciseId: string) => removeExerciseFromDay(dayExerciseId),
    onSuccess: invalidate,
  });
}

export function useSwapDayExercises() {
  const invalidate = useInvalidateSplits();
  return useMutation({
    mutationFn: (vars: { firstId: string; secondId: string }) =>
      swapDayExercises(vars.firstId, vars.secondId),
    onSuccess: invalidate,
  });
}
