/** Conversoes de texto digitado para numero, aceitando virgula decimal. */

export function parseDecimal(input: string): number | null {
  const normalized = input.trim().replace(',', '.');
  if (normalized === '') {
    return null;
  }
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

export function parseInteger(input: string): number | null {
  const value = parseDecimal(input);
  if (value === null || !Number.isInteger(value)) {
    return null;
  }
  return value;
}

/** Duracao em segundos para "1h 05min" ou "48min". */
export function formatDuration(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) {
    return '—';
  }

  const totalMinutes = Math.floor(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes}min`;
  }
  return `${hours}h ${String(minutes).padStart(2, '0')}min`;
}
