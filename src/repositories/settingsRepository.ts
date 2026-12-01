/** Preferencias simples guardadas em chave/valor no banco local. */

import { getDatabase } from '@/db/client';
import type { Weekday } from '@/domain/dates';

export interface TrainingPreferences {
  /** Treinos por semana que o usuario pretende fazer. */
  weeklyGoal: number;
  /** Dias da semana planejados. Vazio = sem plano fixo. */
  plannedWeekdays: Weekday[];
}

export const DEFAULT_PREFERENCES: TrainingPreferences = {
  weeklyGoal: 4,
  plannedWeekdays: [],
};

const WEEKLY_GOAL_KEY = 'weekly_goal';
const PLANNED_WEEKDAYS_KEY = 'planned_weekdays';

function parseWeeklyGoal(raw: string | undefined): number {
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1 || value > 14) {
    return DEFAULT_PREFERENCES.weeklyGoal;
  }
  return value;
}

function parsePlannedWeekdays(raw: string | undefined): Weekday[] {
  if (raw === undefined || raw.trim() === '') {
    return [];
  }

  const parsed = raw
    .split(',')
    .map((part) => Number(part.trim()))
    .filter((value): value is Weekday => Number.isInteger(value) && value >= 0 && value <= 6);

  return [...new Set(parsed)].sort((a, b) => a - b);
}

export async function getPreferences(): Promise<TrainingPreferences> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ key: string; value: string }>(
    'SELECT key, value FROM settings WHERE key IN (?, ?)',
    WEEKLY_GOAL_KEY,
    PLANNED_WEEKDAYS_KEY,
  );

  const map = new Map(rows.map((row) => [row.key, row.value]));

  return {
    weeklyGoal: parseWeeklyGoal(map.get(WEEKLY_GOAL_KEY)),
    plannedWeekdays: parsePlannedWeekdays(map.get(PLANNED_WEEKDAYS_KEY)),
  };
}

async function writeSetting(key: string, value: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
    key,
    value,
  );
}

export async function setWeeklyGoal(goal: number): Promise<void> {
  if (!Number.isInteger(goal) || goal < 1 || goal > 14) {
    throw new Error('A meta semanal deve ficar entre 1 e 14 treinos.');
  }
  await writeSetting(WEEKLY_GOAL_KEY, String(goal));
}

export async function setPlannedWeekdays(weekdays: readonly Weekday[]): Promise<void> {
  const unique = [...new Set(weekdays)].sort((a, b) => a - b);
  await writeSetting(PLANNED_WEEKDAYS_KEY, unique.join(','));
}
