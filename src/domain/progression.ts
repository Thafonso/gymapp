/**
 * Progressao por exercicio (CLAUDE.md 3.4).
 *
 * Regra central: aumento de carga isolado NAO e evolucao. O sinal principal
 * aqui e o 1RM estimado, que ja combina carga e repeticoes, e o volume entra
 * como segundo sinal para o caso de a forca ficar parada enquanto o trabalho
 * total sobe.
 */

import { daysBetween, type DateKey } from './dates';
import {
  bestSet,
  countWorkingSets,
  heaviestWeight,
  setOneRepMax,
  totalRepetitions,
  totalVolume,
  type PerformedSet,
} from './volume';

export interface ExerciseSession {
  workoutId: string;
  date: DateKey;
  sets: PerformedSet[];
}

export interface SessionMetrics {
  workoutId: string;
  date: DateKey;
  volumeKg: number;
  totalReps: number;
  workingSetCount: number;
  heaviestWeightKg: number | null;
  /** Melhor 1RM estimado entre as series de trabalho da sessao. */
  bestOneRepMaxKg: number | null;
}

export interface ProgressionOptions {
  isUnilateral?: boolean;
}

export function summarizeSession(
  session: ExerciseSession,
  options: ProgressionOptions = {},
): SessionMetrics {
  const best = bestSet(session.sets);

  return {
    workoutId: session.workoutId,
    date: session.date,
    volumeKg: totalVolume(session.sets, { isUnilateral: options.isUnilateral === true }),
    totalReps: totalRepetitions(session.sets),
    workingSetCount: countWorkingSets(session.sets),
    heaviestWeightKg: heaviestWeight(session.sets),
    bestOneRepMaxKg: best === null ? null : setOneRepMax(best),
  };
}

/** Serie temporal da mais antiga para a mais recente. */
export function buildProgressionSeries(
  sessions: readonly ExerciseSession[],
  options: ProgressionOptions = {},
): SessionMetrics[] {
  return [...sessions]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((session) => summarizeSession(session, options));
}

// ------------------------------------------------------------- Recordes

export interface RecordEntry {
  value: number;
  date: DateKey;
}

export interface PersonalRecords {
  /** Maior carga numa serie de trabalho. */
  heaviestWeight: RecordEntry | null;
  /** Melhor 1RM estimado. */
  bestOneRepMax: RecordEntry | null;
  /** Maior volume numa unica sessao. */
  bestSessionVolume: RecordEntry | null;
}

function pickMax(
  series: readonly SessionMetrics[],
  read: (metrics: SessionMetrics) => number | null,
): RecordEntry | null {
  let best: RecordEntry | null = null;

  for (const metrics of series) {
    const value = read(metrics);
    if (value === null || !Number.isFinite(value) || value <= 0) {
      continue;
    }
    // Empate fica com a marca mais antiga: foi quando ela foi atingida.
    if (best === null || value > best.value) {
      best = { value, date: metrics.date };
    }
  }

  return best;
}

export function findPersonalRecords(series: readonly SessionMetrics[]): PersonalRecords {
  return {
    heaviestWeight: pickMax(series, (m) => m.heaviestWeightKg),
    bestOneRepMax: pickMax(series, (m) => m.bestOneRepMaxKg),
    bestSessionVolume: pickMax(series, (m) => m.volumeKg),
  };
}

// ------------------------------------------------------------- Tendencia

export type ProgressionTrend = 'progressing' | 'holding' | 'regressing' | 'insufficient';

export interface ProgressionAssessment {
  trend: ProgressionTrend;
  /** Variacao do 1RM estimado entre o bloco antigo e o recente, em %. */
  oneRepMaxChangePct: number | null;
  /** Variacao do volume medio por sessao, em %. */
  volumeChangePct: number | null;
  /** Sessoes consideradas na comparacao, somando os dois blocos. */
  sessionsCompared: number;
  /** Explicacao curta, para mostrar na tela sem o usuario ter que deduzir. */
  reason: string;
}

/** Sessoes minimas para arriscar qualquer leitura de tendencia. */
export const MIN_SESSIONS_FOR_TREND = 4;

/** Abaixo disso a variacao e ruido de um dia melhor ou pior. */
export const STRENGTH_THRESHOLD_PCT = 2.5;
export const VOLUME_THRESHOLD_PCT = 7.5;

function mean(values: readonly number[]): number | null {
  const usable = values.filter((value) => Number.isFinite(value));
  if (usable.length === 0) {
    return null;
  }
  return usable.reduce((sum, value) => sum + value, 0) / usable.length;
}

function changePct(previous: number | null, current: number | null): number | null {
  if (previous === null || current === null || previous === 0) {
    return null;
  }
  return ((current - previous) / previous) * 100;
}

/**
 * Compara o bloco mais recente com o anterior. Nao olha carga sozinha:
 * o 1RM estimado so sobe se carga e repeticoes juntas melhorarem.
 */
export function assessProgression(series: readonly SessionMetrics[]): ProgressionAssessment {
  if (series.length < MIN_SESSIONS_FOR_TREND) {
    return {
      trend: 'insufficient',
      oneRepMaxChangePct: null,
      volumeChangePct: null,
      sessionsCompared: series.length,
      reason: `São necessárias ao menos ${MIN_SESSIONS_FOR_TREND} sessões para avaliar a tendência.`,
    };
  }

  // Blocos de ate 3 sessoes de cada lado, para amortecer um dia fora da curva.
  const blockSize = Math.min(3, Math.floor(series.length / 2));
  const recent = series.slice(-blockSize);
  const earlier = series.slice(-blockSize * 2, -blockSize);

  const recentStrength = mean(
    recent.map((m) => m.bestOneRepMaxKg).filter((v): v is number => v !== null),
  );
  const earlierStrength = mean(
    earlier.map((m) => m.bestOneRepMaxKg).filter((v): v is number => v !== null),
  );
  const recentVolume = mean(recent.map((m) => m.volumeKg));
  const earlierVolume = mean(earlier.map((m) => m.volumeKg));

  const oneRepMaxChangePct = changePct(earlierStrength, recentStrength);
  const volumeChangePct = changePct(earlierVolume, recentVolume);
  const sessionsCompared = recent.length + earlier.length;

  if (oneRepMaxChangePct === null && volumeChangePct === null) {
    return {
      trend: 'insufficient',
      oneRepMaxChangePct,
      volumeChangePct,
      sessionsCompared,
      reason: 'Falta carga ou repetição registrada nas séries de trabalho.',
    };
  }

  if (oneRepMaxChangePct !== null && oneRepMaxChangePct >= STRENGTH_THRESHOLD_PCT) {
    return {
      trend: 'progressing',
      oneRepMaxChangePct,
      volumeChangePct,
      sessionsCompared,
      reason: 'Carga e repetições juntas melhoraram nas últimas sessões.',
    };
  }

  if (oneRepMaxChangePct !== null && oneRepMaxChangePct <= -STRENGTH_THRESHOLD_PCT) {
    return {
      trend: 'regressing',
      oneRepMaxChangePct,
      volumeChangePct,
      sessionsCompared,
      reason: 'O desempenho das séries de trabalho caiu em relação ao bloco anterior.',
    };
  }

  if (volumeChangePct !== null && volumeChangePct >= VOLUME_THRESHOLD_PCT) {
    return {
      trend: 'progressing',
      oneRepMaxChangePct,
      volumeChangePct,
      sessionsCompared,
      reason: 'A força está estável, mas o volume de trabalho subiu.',
    };
  }

  if (volumeChangePct !== null && volumeChangePct <= -VOLUME_THRESHOLD_PCT) {
    return {
      trend: 'regressing',
      oneRepMaxChangePct,
      volumeChangePct,
      sessionsCompared,
      reason: 'A força está estável, mas o volume de trabalho caiu.',
    };
  }

  return {
    trend: 'holding',
    oneRepMaxChangePct,
    volumeChangePct,
    sessionsCompared,
    reason: 'Desempenho e volume estáveis — pode ser hora de mudar algum estímulo.',
  };
}

export const TREND_LABELS: Record<ProgressionTrend, string> = {
  progressing: 'Evoluindo',
  holding: 'Estável',
  regressing: 'Em queda',
  insufficient: 'Sem dados',
};

// ------------------------------------------------------------- Frequencia

/**
 * Dias minimos de historico para falar em "por semana". Abaixo disso a
 * extrapolacao mente: tres sessoes num mesmo dia virariam 21 por semana.
 */
export const MIN_DAYS_FOR_FREQUENCY = 7;

/** Execucoes por semana do exercicio no intervalo coberto pela serie. */
export function executionFrequency(
  series: readonly SessionMetrics[],
  today: DateKey,
): number | null {
  const first = series[0];
  if (first === undefined) {
    return null;
  }

  const span = daysBetween(first.date, today) + 1;
  if (span < MIN_DAYS_FOR_FREQUENCY) {
    return null;
  }

  return (series.length / span) * 7;
}

/** Dias desde a ultima execucao do exercicio. */
export function daysSinceLastExecution(
  series: readonly SessionMetrics[],
  today: DateKey,
): number | null {
  const last = series.at(-1);
  return last === undefined ? null : daysBetween(last.date, today);
}

/** Volume somado de todas as sessoes da serie. */
export function accumulatedVolume(series: readonly SessionMetrics[]): number {
  return series.reduce((sum, metrics) => sum + metrics.volumeKg, 0);
}
