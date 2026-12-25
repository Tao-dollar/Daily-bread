import { TOTAL_CHAPTERS } from "../data/books";
import { toDateKey, type DateKey } from "../lib/dates";
import { findLastRead, percentOf } from "../lib/progress";
import { calculateStreak } from "../lib/streak";
import type { AppState } from "./appState";

/** Everything the UI needs for headline numbers, derived from saved state. */
export function selectStats(state: AppState, today: DateKey = toDateKey()) {
  const times = Object.values(state.completed);
  const completedCount = times.length;
  const readDays = new Set(times.map((t) => toDateKey(t)));
  const readTodayCount = times.filter((t) => toDateKey(t) === today).length;

  return {
    completedCount,
    totalChapters: TOTAL_CHAPTERS,
    percent: percentOf(completedCount),
    remaining: TOTAL_CHAPTERS - completedCount,
    started: completedCount > 0,
    finished: completedCount === TOTAL_CHAPTERS,
    streak: calculateStreak(readDays, today, new Set(state.pausedDates)),
    readTodayCount,
    lastRead: findLastRead(state.completed),
  };
}

export type Stats = ReturnType<typeof selectStats>;
