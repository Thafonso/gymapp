/**
 * Datas de treino sao tratadas como dias de calendario local, no formato
 * `YYYY-MM-DD`. Guardar a data assim (e nao um instante UTC) evita que um
 * treino da noite apareca no dia seguinte por causa de fuso.
 */

export type DateKey = string;

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 86_400_000;

export function toDateKey(date: Date): DateKey {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function fromDateKey(key: DateKey): Date {
  if (!DATE_KEY_PATTERN.test(key)) {
    throw new Error(`Data invalida: ${key}`);
  }
  const [year, month, day] = key.split('-').map(Number) as [number, number, number];
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    throw new Error(`Data inexistente no calendario: ${key}`);
  }
  return date;
}

export function isDateKey(value: string): boolean {
  if (!DATE_KEY_PATTERN.test(value)) {
    return false;
  }
  try {
    fromDateKey(value);
    return true;
  } catch {
    return false;
  }
}

export function addDays(key: DateKey, days: number): DateKey {
  const date = fromDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

/** Dias de calendario entre duas datas (`to - from`). */
export function daysBetween(from: DateKey, to: DateKey): number {
  const diff = fromDateKey(to).getTime() - fromDateKey(from).getTime();
  // Arredonda para absorver a hora a mais ou a menos do horario de verao.
  return Math.round(diff / MS_PER_DAY);
}

/** 0 = domingo … 6 = sabado, igual a `Date.getDay`. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export function weekdayOf(key: DateKey): Weekday {
  return fromDateKey(key).getDay() as Weekday;
}

/** Segunda-feira da semana da data informada. */
export function startOfWeek(key: DateKey): DateKey {
  const weekday = weekdayOf(key);
  const offset = weekday === 0 ? -6 : 1 - weekday;
  return addDays(key, offset);
}

export function endOfWeek(key: DateKey): DateKey {
  return addDays(startOfWeek(key), 6);
}

/** Todas as datas de `from` ate `to`, inclusive. */
export function eachDay(from: DateKey, to: DateKey): DateKey[] {
  const total = daysBetween(from, to);
  if (total < 0) {
    return [];
  }
  const days: DateKey[] = [];
  for (let offset = 0; offset <= total; offset += 1) {
    days.push(addDays(from, offset));
  }
  return days;
}

const WEEKDAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const;

export function weekdayLabel(weekday: Weekday): string {
  return WEEKDAY_LABELS[weekday] ?? '';
}

/** Rotulo curto para listas de historico: "hoje", "ontem" ou "12/03". */
export function relativeDayLabel(key: DateKey, today: DateKey): string {
  const diff = daysBetween(key, today);
  if (diff === 0) {
    return 'hoje';
  }
  if (diff === 1) {
    return 'ontem';
  }
  const date = fromDateKey(key);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}`;
}
