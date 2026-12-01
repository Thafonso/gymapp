import { useMemo } from 'react';

import {
  daysSinceLastWorkout,
  plannedStreak,
  summarizeWeek,
  weeklyFrequency,
  type WeekSummary,
} from '@/domain/consistency';
import { toDateKey, type DateKey } from '@/domain/dates';
import { resolvePeriodRange, type PeriodKey } from '@/domain/period';

import { usePreferences } from './usePreferences';
import { useTrainedDates, useWorkoutHistory } from './useWorkoutData';

export interface ConsistencySummary {
  isLoading: boolean;
  /** `null` enquanto nao ha dado suficiente — nunca um numero inventado. */
  streak: number | null;
  workoutCount: number | null;
  weeklyFrequency: number | null;
  totalVolumeKg: number | null;
  daysSinceLast: number | null;
  currentWeek: WeekSummary | null;
  hasAnyWorkout: boolean;
  today: DateKey;
}

/**
 * Junta preferencias, datas treinadas e historico num resumo pronto para a
 * tela. Os calculos vivem em `domain/consistency`: aqui so se compoe.
 */
export function useConsistencySummary(period: PeriodKey): ConsistencySummary {
  const today = toDateKey(new Date());
  const { preferences, isLoading: loadingPreferences } = usePreferences();

  const range = useMemo(() => resolvePeriodRange(period), [period]);
  const from = range === null ? undefined : toDateKey(range.from);
  const to = range === null ? undefined : toDateKey(range.to);

  const { data: datesInRange, isLoading: loadingRange } = useTrainedDates(from, to);
  const { data: allDates, isLoading: loadingAll } = useTrainedDates();
  const { data: history, isLoading: loadingHistory } = useWorkoutHistory(
    from === undefined || to === undefined ? {} : { from, to },
  );

  const isLoading = loadingPreferences || loadingRange || loadingAll || loadingHistory;

  return useMemo(() => {
    const everyDate = allDates ?? [];
    const hasAnyWorkout = everyDate.length > 0;

    if (isLoading || !hasAnyWorkout) {
      return {
        isLoading,
        streak: null,
        workoutCount: null,
        weeklyFrequency: null,
        totalVolumeKg: null,
        daysSinceLast: null,
        currentWeek: null,
        hasAnyWorkout,
        today,
      };
    }

    const inRange = datesInRange ?? [];

    return {
      isLoading: false,
      streak: plannedStreak({
        trainedDates: everyDate,
        plannedWeekdays: preferences.plannedWeekdays,
        today,
      }),
      workoutCount: history?.length ?? inRange.length,
      weeklyFrequency:
        from === undefined || to === undefined ? null : weeklyFrequency(inRange, from, to),
      totalVolumeKg: (history ?? []).reduce((sum, workout) => sum + workout.totalVolumeKg, 0),
      daysSinceLast: daysSinceLastWorkout(everyDate, today),
      currentWeek: summarizeWeek(
        everyDate,
        preferences.plannedWeekdays,
        today,
        preferences.weeklyGoal,
      ),
      hasAnyWorkout,
      today,
    };
  }, [allDates, datesInRange, from, history, isLoading, preferences, to, today]);
}
