/**
 * Janelas de analise usadas pelo dashboard e pelos graficos de evolucao
 * (CLAUDE.md 3.1). Regra de negocio pura: nao importa nada de UI.
 */
export type PeriodKey = '7d' | '30d' | '90d' | '6m' | 'custom';

export interface PeriodOption {
  key: PeriodKey;
  label: string;
  /** Dias cobertos pela janela. `null` quando o usuario define o intervalo. */
  days: number | null;
}

export const PERIOD_OPTIONS: readonly PeriodOption[] = [
  { key: '7d', label: '7 dias', days: 7 },
  { key: '30d', label: '30 dias', days: 30 },
  { key: '90d', label: '90 dias', days: 90 },
  { key: '6m', label: '6 meses', days: 182 },
  { key: 'custom', label: 'Personalizado', days: null },
] as const;

export const DEFAULT_PERIOD: PeriodKey = '30d';

export interface DateRange {
  /** Inicio do intervalo, inclusivo. */
  from: Date;
  /** Fim do intervalo, inclusivo. */
  to: Date;
}

export function getPeriodOption(key: PeriodKey): PeriodOption {
  const option = PERIOD_OPTIONS.find((candidate) => candidate.key === key);
  if (option === undefined) {
    throw new Error(`Periodo desconhecido: ${key}`);
  }
  return option;
}

/**
 * Converte uma janela em intervalo de datas terminando em `reference`.
 * Um periodo de 7 dias inclui hoje e os 6 dias anteriores.
 */
export function resolvePeriodRange(key: PeriodKey, reference: Date = new Date()): DateRange | null {
  const { days } = getPeriodOption(key);
  if (days === null) {
    return null;
  }

  const to = endOfDay(reference);
  const from = startOfDay(new Date(reference.getTime()));
  from.setDate(from.getDate() - (days - 1));

  return { from, to };
}

export function startOfDay(date: Date): Date {
  const copy = new Date(date.getTime());
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export function endOfDay(date: Date): Date {
  const copy = new Date(date.getTime());
  copy.setHours(23, 59, 59, 999);
  return copy;
}

/** Numero de dias de calendario cobertos por um intervalo, inclusivo. */
export function countDaysInRange({ from, to }: DateRange): number {
  const ms = startOfDay(to).getTime() - startOfDay(from).getTime();
  return Math.floor(ms / 86_400_000) + 1;
}
