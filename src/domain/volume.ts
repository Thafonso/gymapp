/**
 * Calculos de carga, volume e estimativa de 1RM.
 *
 * Regras puras: recebem numeros, devolvem numeros. Nada de banco nem de UI.
 */

export interface PerformedSet {
  weightKg: number | null;
  repetitions: number | null;
  rpe?: number | null;
  rir?: number | null;
  isWarmup: boolean;
}

export interface VolumeOptions {
  /**
   * Exercicio unilateral: a carga e registrada por lado e as repeticoes
   * tambem, entao o volume movimentado e o dobro.
   */
  isUnilateral?: boolean;
  /** Por padrao o aquecimento nao entra no volume de trabalho. */
  includeWarmup?: boolean;
}

/** Volume de uma serie: carga x repeticoes. Serie incompleta vale 0. */
export function setVolume(set: PerformedSet, options: VolumeOptions = {}): number {
  const { isUnilateral = false, includeWarmup = false } = options;

  if (set.isWarmup && !includeWarmup) {
    return 0;
  }
  if (set.weightKg === null || set.repetitions === null) {
    return 0;
  }
  if (set.weightKg < 0 || set.repetitions < 0) {
    return 0;
  }

  const volume = set.weightKg * set.repetitions;
  return isUnilateral ? volume * 2 : volume;
}

export function totalVolume(sets: readonly PerformedSet[], options: VolumeOptions = {}): number {
  return sets.reduce((sum, set) => sum + setVolume(set, options), 0);
}

/** Repeticoes de trabalho somadas (aquecimento fora). */
export function totalRepetitions(sets: readonly PerformedSet[], options: VolumeOptions = {}): number {
  const { includeWarmup = false } = options;
  return sets.reduce((sum, set) => {
    if (set.isWarmup && !includeWarmup) {
      return sum;
    }
    return sum + (set.repetitions ?? 0);
  }, 0);
}

export function workingSets(sets: readonly PerformedSet[]): PerformedSet[] {
  return sets.filter((set) => !set.isWarmup && set.weightKg !== null && set.repetitions !== null);
}

/**
 * 1RM estimado pela formula de Epley: `carga x (1 + reps / 30)`.
 *
 * A formula perde precisao conforme as repeticoes sobem, entao acima de 12
 * devolvemos `null` em vez de um numero em que nao da para confiar.
 */
export const MAX_REPS_FOR_ONE_REP_MAX = 12;

export function estimateOneRepMax(weightKg: number, repetitions: number): number | null {
  if (!Number.isFinite(weightKg) || !Number.isFinite(repetitions)) {
    return null;
  }
  if (weightKg <= 0 || repetitions <= 0 || repetitions > MAX_REPS_FOR_ONE_REP_MAX) {
    return null;
  }
  if (repetitions === 1) {
    return weightKg;
  }
  return weightKg * (1 + repetitions / 30);
}

export function setOneRepMax(set: PerformedSet): number | null {
  if (set.isWarmup || set.weightKg === null || set.repetitions === null) {
    return null;
  }
  return estimateOneRepMax(set.weightKg, set.repetitions);
}

/** Melhor serie do conjunto, pelo 1RM estimado. */
export function bestSet(sets: readonly PerformedSet[]): PerformedSet | null {
  let best: PerformedSet | null = null;
  let bestScore = -1;

  for (const set of sets) {
    const score = setOneRepMax(set);
    if (score !== null && score > bestScore) {
      best = set;
      bestScore = score;
    }
  }

  return best;
}

/** Maior carga usada numa serie de trabalho completa. */
export function heaviestWeight(sets: readonly PerformedSet[]): number | null {
  const weights = workingSets(sets)
    .map((set) => set.weightKg)
    .filter((weight): weight is number => weight !== null);

  return weights.length > 0 ? Math.max(...weights) : null;
}

/** Variacao percentual de `previous` para `current`. */
export function percentChange(previous: number, current: number): number | null {
  if (!Number.isFinite(previous) || !Number.isFinite(current) || previous === 0) {
    return null;
  }
  return ((current - previous) / previous) * 100;
}

/** Carga sem casas desnecessarias: 30, 27,5 — nunca "27.50". */
export function formatWeight(weightKg: number | null): string {
  if (weightKg === null || !Number.isFinite(weightKg)) {
    return '—';
  }
  const rounded = Math.round(weightKg * 100) / 100;
  return rounded.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

/** Volume em kg, abreviado para caber nos cards: 12,4 t / 840 kg. */
export function formatVolume(volumeKg: number): string {
  if (!Number.isFinite(volumeKg) || volumeKg <= 0) {
    return '0';
  }
  if (volumeKg >= 1000) {
    return `${(volumeKg / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} t`;
  }
  return `${Math.round(volumeKg).toLocaleString('pt-BR')} kg`;
}

/** Repeticoes das series de trabalho: "10 / 10 / 8". */
export function formatRepsSequence(sets: readonly PerformedSet[]): string {
  const reps = sets
    .filter((set) => !set.isWarmup)
    .map((set) => (set.repetitions === null ? '—' : String(set.repetitions)));

  return reps.length > 0 ? reps.join(' / ') : '—';
}
