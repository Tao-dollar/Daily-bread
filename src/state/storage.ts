import { toDateKey } from "../lib/dates";
import { MILESTONES, CHAPTER_BY_KEY } from "../lib/progress";
import { DEFAULT_PLAN, isPlanId } from "../lib/plans";
import { createInitialState, type AppState, type Bookmark, type Prayer, type Reflection, type ThemeId } from "./appState";

export const STORAGE_KEY = "daily-bread:v1";
const MAX_TEXT = 2000;
const MAX_REFLECTIONS = 500;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const str = (v: unknown, max = MAX_TEXT) => (typeof v === "string" ? v.slice(0, max) : "");
const validDate = (v: unknown): v is string => typeof v === "string" && !Number.isNaN(Date.parse(v));

/** Turns untrusted JSON into a safe AppState, dropping anything invalid. */
export function sanitizeState(raw: unknown): AppState {
  const base = createInitialState();
  if (!isObj(raw)) return base;

  const completed: Record<string, string> = {};
  if (isObj(raw.completed)) {
    for (const [key, at] of Object.entries(raw.completed)) {
      if (CHAPTER_BY_KEY.has(key) && validDate(at)) completed[key] = at;
    }
  }

  const reflections: Reflection[] = Array.isArray(raw.reflections)
    ? raw.reflections
        .filter(isObj)
        .filter((r) => typeof r.id === "string")
        .slice(0, MAX_REFLECTIONS)
        .map((r) => ({
          id: str(r.id, 64),
          date: typeof r.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.date) ? r.date : toDateKey(),
          passage: str(r.passage, 120),
          stoodOut: str(r.stoodOut),
          learning: str(r.learning),
          liveOut: str(r.liveOut),
        }))
    : [];

  const bookmarks: Bookmark[] = Array.isArray(raw.bookmarks)
    ? raw.bookmarks
        .filter(isObj)
        .filter((b) => typeof b.id === "string" && typeof b.chapterKey === "string")
        .slice(0, 500)
        .map((b) => ({
          id: str(b.id, 64),
          chapterKey: str(b.chapterKey, 120) as Bookmark["chapterKey"],
          passage: str(b.passage, 120),
          note: str(b.note),
          createdAt: typeof b.createdAt === "string" && validDate(b.createdAt) ? b.createdAt : new Date().toISOString(),
        }))
    : [];

  const prayers: Prayer[] = Array.isArray(raw.prayers)
    ? raw.prayers
        .filter(isObj)
        .filter((p) => typeof p.id === "string" && typeof p.text === "string")
        .slice(0, 500)
        .map((p) => ({
          id: str(p.id, 64),
          text: str(p.text),
          createdAt: typeof p.createdAt === "string" && validDate(p.createdAt) ? p.createdAt : new Date().toISOString(),
          answeredAt: typeof p.answerAt === "string" && validDate(p.answerAt) ? p.answerAt : typeof p.answeredAt === "string" && validDate(p.answeredAt) ? p.answeredAt : null,
        }))
    : [];

  const pausedDates = Array.isArray(raw.pausedDates)
    ? raw.pausedDates.filter((date): date is string => typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)).slice(0, 366)
    : [];
  const theme: ThemeId = raw.theme === "dark" || raw.theme === "sepia" ? raw.theme : "light";

  return {
    ...base,
    completed,
    plan: isPlanId(raw.plan) ? raw.plan : DEFAULT_PLAN,
    planStart: typeof raw.planStart === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.planStart) ? raw.planStart : null,
    celebrated: Array.isArray(raw.celebrated)
      ? raw.celebrated.filter((m): m is number => (MILESTONES as readonly unknown[]).includes(m))
      : [],
    reflections,
    bookmarks,
    reminderEnabled: raw.reminderEnabled === true,
    reminderTime: typeof raw.reminderTime === "string" && /^\d{2}:\d{2}$/.test(raw.reminderTime) ? raw.reminderTime : "19:00",
    prayers,
    pausedDates,
    theme,
  };
}

/** Returns saved state, or null if nothing is saved or storage is unavailable. */
export function loadState(): AppState | null {
  try {
    const text = window.localStorage.getItem(STORAGE_KEY);
    return text ? sanitizeState(JSON.parse(text)) : null;
  } catch {
    return null; // private mode, blocked storage, or corrupted JSON
  }
}

export function saveState(state: AppState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
