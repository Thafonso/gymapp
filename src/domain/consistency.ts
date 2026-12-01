/**
 * Consistencia de treino (CLAUDE.md 3.2).
 *
 * Regra central: descansar conforme o planejamento NAO e falha. Por isso
 * existem duas sequencias diferentes, e a que o app destaca e a planejada.
 */

import {
  addDays,
  daysBetween,
  eachDay,
  endOfWeek,
  startOfWeek,
  weekdayOf,
  type DateKey,
  type Weekday,
} from './dates';

/** Dias da semana em que o usuario planeja treinar. Vazio = sem plano. */
export type PlannedWeekdays = readonly Weekday[];

export interface ConsistencyInput {
  /** Datas com treino concluido. Repeticoes e ordem nao importam. */
  trainedDates: readonly DateKey[];
  plannedWeekdays: PlannedWeekdays;
  today: DateKey;
}

function toDateSet(dates: readonly DateKey[]): Set<DateKey> {
  return new Set(dates);
}

/**
 * Dias de calendario seguidos com treino, contando para tras a partir de hoje.
 * Nao ter treinado hoje ainda nao zera a sequencia: o dia nao acabou.
 */
export function calendarStreak(trainedDates: readonly DateKey[], today: DateKey): number {
  const trained = toDateSet(trainedDates);
  let cursor = trained.has(today) ? today : addDays(today, -1);
  let streak = 0;

  while (trained.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

/**
 * Sequencia de dias planejados cumpridos. Um dia sem treino so quebra a
 * sequencia se ele estava planejado; folga prevista e ignorada.
 *
 * Sem plano definido, cai na sequencia de calendario.
 */
export function plannedStreak(input: ConsistencyInput): number {
  const { trainedDates, plannedWeekdays, today } = input;

  if (plannedWeekdays.length === 0) {
    return calendarStreak(trainedDates, today);
  }

  const trained = toDateSet(trainedDates);
  const planned = new Set<Weekday>(plannedWeekdays);
  let streak = 0;

  // Hoje ainda pode ser cumprido, entao nunca quebra a sequencia.
  let cursor = trained.has(today) ? today : addDays(today, -1);

  // Limite de seguranca: 2 anos para tras.
  for (let guard = 0; guard < 732; guard += 1) {
    const isPlanned = planned.has(weekdayOf(cursor));
    const didTrain = trained.has(cursor);

    if (didTrain) {
      streak += 1;
    } else if (isPlanned) {
      break;
    }

    cursor = addDays(cursor, -1);
  }

  return streak;
}

export interface WeekSummary {
  weekStart: DateKey;
  weekEnd: DateKey;
  trainedCount: number;
  plannedCount: number;
  /** 0 a 1, limitado a 1 mesmo treinando acima do planejado. */
  completion: number;
}

/** Resumo de uma semana (segunda a domingo). */
export function summarizeWeek(
  trainedDates: readonly DateKey[],
  plannedWeekdays: PlannedWeekdays,
  anyDayInWeek: DateKey,
  weeklyGoal?: number,
): WeekSummary {
  const weekStart = startOfWeek(anyDayInWeek);
  const weekEnd = endOfWeek(anyDayInWeek);
  const trained = toDateSet(trainedDates);
  const planned = new Set<Weekday>(plannedWeekdays);

  const days = eachDay(weekStart, weekEnd);
  const trainedCount = days.filter((day) => trained.has(day)).length;

  const plannedCount =
    weeklyGoal !== undefined && weeklyGoal > 0
      ? weeklyGoal
      : days.filter((day) => planned.has(weekdayOf(day))).length;

  const completion = plannedCount > 0 ? Math.min(1, trainedCount / plannedCount) : 0;

  return { weekStart, weekEnd, trainedCount, plannedCount, completion };
}

/** Resumo das ultimas `weeks` semanas, da mais antiga para a mais recente. */
export function summarizeRecentWeeks(
  trainedDates: readonly DateKey[],
  plannedWeekdays: PlannedWeekdays,
  today: DateKey,
  weeks: number,
  weeklyGoal?: number,
): WeekSummary[] {
  if (weeks <= 0) {
    return [];
  }

  const summaries: WeekSummary[] = [];
  for (let index = weeks - 1; index >= 0; index -= 1) {
    const dayInWeek = addDays(startOfWeek(today), -7 * index);
    summaries.push(summarizeWeek(trainedDates, plannedWeekdays, dayInWeek, weeklyGoal));
  }
  return summaries;
}

/** Media de treinos por semana num intervalo, em treinos/semana. */
export function weeklyFrequency(
  trainedDates: readonly DateKey[],
  from: DateKey,
  to: DateKey,
): number | null {
  const totalDays = daysBetween(from, to) + 1;
  if (totalDays <= 0) {
    return null;
  }

  const trained = new Set(trainedDates);
  const count = eachDay(from, to).filter((day) => trained.has(day)).length;

  return (count / totalDays) * 7;
}

export interface TrainingGap {
  from: DateKey;
  to: DateKey;
  days: number;
}

/**
 * Periodos sem treinar com pelo menos `minDays` dias, entre o primeiro
 * treino e hoje. Usado no historico de interrupcoes.
 */
export function trainingGaps(
  trainedDates: readonly DateKey[],
  today: DateKey,
  minDays = 3,
): TrainingGap[] {
  const sorted = [...new Set(trainedDates)].sort();
  if (sorted.length === 0) {
    return [];
  }

  const gaps: TrainingGap[] = [];
  const boundaries = [...sorted, today];

  for (let index = 0; index < boundaries.length - 1; index += 1) {
    const current = boundaries[index];
    const next = boundaries[index + 1];
    if (current === undefined || next === undefined) {
      continue;
    }

    const between = daysBetween(current, next) - 1;
    if (between >= minDays) {
      gaps.push({ from: addDays(current, 1), to: addDays(next, -1), days: between });
    }
  }

  return gaps;
}

/** Dias desde o ultimo treino. `null` quando nunca treinou. */
export function daysSinceLastWorkout(
  trainedDates: readonly DateKey[],
  today: DateKey,
): number | null {
  if (trainedDates.length === 0) {
    return null;
  }
  const last = [...trainedDates].sort().at(-1);
  return last === undefined ? null : daysBetween(last, today);
}
