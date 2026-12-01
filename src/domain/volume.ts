/**
 * Calculos de carga, volume e estimativa de 1RM.
 *
 * Regras puras: recebem numeros, devolvem numeros. Nada de banco nem de UI.
 */

/**
 * Tipo da serie, na linguagem do protocolo de periodizacao ondulatoria:
 *
 * - `warmup`  aquecimento, carga leve, nao conta como trabalho;
 * - `feeder`  serie de preparacao, dentro da faixa de repeticoes mas longe
 *             da falha;
 * - `work`    serie de trabalho, perto da falha (1 a 2 RIR);
 * - `top`     serie principal, ate a falha (0 RIR).
 */
export type SetType = 'warmup' | 'feeder' | 'work' | 'top';

export const SET_TYPES: readonly SetType[] = ['warmup', 'feeder', 'work', 'top'] as const;

export const SET_TYPE_LABELS: Record<SetType, string> = {
  warmup: 'Aquecimento',
  feeder: 'Feeder',
  work: 'Work',
  top: 'Top',
};

/** Rotulo dos chips de selecao: os quatro precisam caber em uma linha. */
export const SET_TYPE_CHIP_LABELS: Record<SetType, string> = {
  warmup: 'Aquec.',
  feeder: 'Feeder',
  work: 'Work',
  top: 'Top',
};

/** Rotulo curto para a lista de series, onde o espaco e apertado. */
export const SET_TYPE_SHORT_LABELS: Record<SetType, string> = {
  warmup: 'Aq',
  feeder: 'F',
  work: 'W',
  top: 'T',
};

/** RIR que o protocolo prescreve para cada tipo. `null` quando nao prescreve. */
export const SET_TYPE_PRESCRIBED_RIR: Record<SetType, string | null> = {
  warmup: null,
  feeder: null,
  work: '1 a 2 RIR',
  top: '0 RIR',
};

/** Aquecimento nao entra no volume; feeder move carga de verdade e entra. */
export function countsForVolume(type: SetType): boolean {
  return type !== 'warmup';
}

/**
 * Series responsaveis pela hipertrofia segundo o protocolo. Feeders preparam
 * o musculo, mas nao sao contadas como serie de trabalho.
 */
export function isWorkingSet(type: SetType): boolean {
  return type === 'work' || type === 'top';
}

export interface PerformedSet {
  weightKg: number | null;
  repetitions: number | null;
  rpe?: number | null;
  rir?: number | null;
  setType: SetType;
}

export interface VolumeOptions {
  /**
   * Exercicio unilateral: a carga e registrada por lado e as repeticoes
   * tambem, entao o volume movimentado e o dobro.
   */
  isUnilateral?: boolean;
  /** Por padrao o aquecimento nao entra no volume. */
  includeWarmup?: boolean;
}

/** Volume de uma serie: carga x repeticoes. Serie incompleta vale 0. */
export function setVolume(set: PerformedSet, options: VolumeOptions = {}): number {
  const { isUnilateral = false, includeWarmup = false } = options;

  if (!countsForVolume(set.setType) && !includeWarmup) {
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

/** Repeticoes somadas, sem o aquecimento. */
export function totalRepetitions(sets: readonly PerformedSet[], options: VolumeOptions = {}): number {
  const { includeWarmup = false } = options;
  return sets.reduce((sum, set) => {
    if (!countsForVolume(set.setType) && !includeWarmup) {
      return sum;
    }
    return sum + (set.repetitions ?? 0);
  }, 0);
}

/** Series de trabalho completas (work e top), prontas para analise. */
export function workingSets(sets: readonly PerformedSet[]): PerformedSet[] {
  return sets.filter(
    (set) => isWorkingSet(set.setType) && set.weightKg !== null && set.repetitions !== null,
  );
}

export function countWorkingSets(sets: readonly PerformedSet[]): number {
  return sets.filter((set) => isWorkingSet(set.setType)).length;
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

/**
 * Estimativa a partir de uma serie. Vale apenas para work e top: aquecimento
 * e feeder sao propositalmente longe da falha, e estimar 1RM a partir deles
 * subestimaria a forca real.
 */
export function setOneRepMax(set: PerformedSet): number | null {
  if (!isWorkingSet(set.setType) || set.weightKg === null || set.repetitions === null) {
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

/** Repeticoes das series, sem aquecimento: "10 / 10 / 8". */
export function formatRepsSequence(sets: readonly PerformedSet[]): string {
  const reps = sets
    .filter((set) => countsForVolume(set.setType))
    .map((set) => (set.repetitions === null ? '—' : String(set.repetitions)));

  return reps.length > 0 ? reps.join(' / ') : '—';
}
