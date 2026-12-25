import { addDays, dayNumber, type DateKey } from "./dates";

export interface StreakInfo {
  current: number;
  best: number;
  /** True when at least one chapter was read today. */
  readToday: boolean;
}

/**
 * Streaks count consecutive days with at least one chapter read.
 * A streak that ended yesterday is still "alive" until today is over, so
 * opening the app before reading never shows a scary zero.
 */
export function calculateStreak(readDays: ReadonlySet<DateKey>, today: DateKey, pausedDates: ReadonlySet<DateKey> = new Set()): StreakInfo {
  const readToday = readDays.has(today);
  const yesterday = addDays(today, -1);

  let current = 0;
  let cursor: DateKey | null = readToday ? today : readDays.has(yesterday) || pausedDates.has(yesterday) ? yesterday : null;
  while (cursor) {
    if (readDays.has(cursor)) current += 1;
    else if (!pausedDates.has(cursor)) break;
    cursor = addDays(cursor, -1);
  }

  const sorted = [...readDays].map(dayNumber).sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  sorted.forEach((n, i) => {
    run = i > 0 && n === sorted[i - 1] + 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });

  return { current, best: Math.max(best, current), readToday };
}
