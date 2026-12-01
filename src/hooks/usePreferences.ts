import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Weekday } from '@/domain/dates';
import {
  getPreferences,
  setPlannedWeekdays,
  setWeeklyGoal,
  DEFAULT_PREFERENCES,
} from '@/repositories/settingsRepository';

import { queryKeys } from './queryKeys';

export function usePreferences() {
  const query = useQuery({
    queryKey: queryKeys.preferences(),
    queryFn: getPreferences,
    staleTime: 1000 * 60 * 5,
  });

  return {
    ...query,
    // Enquanto carrega, usar o padrao evita piscar numeros errados na tela.
    preferences: query.data ?? DEFAULT_PREFERENCES,
  };
}

export function useSetWeeklyGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (goal: number) => setWeeklyGoal(goal),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.preferences() });
    },
  });
}

export function useSetPlannedWeekdays() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (weekdays: readonly Weekday[]) => setPlannedWeekdays(weekdays),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.preferences() });
    },
  });
}
