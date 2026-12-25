import { ALL_CHAPTERS, BOOKS_BY_ID, TOTAL_CHAPTERS, chapterKeyOf } from "../data/books";
import type { ChapterRef } from "../types";
import { daysBetween, type DateKey } from "./dates";
import type { CompletedMap } from "./progress";

export type PlanId = "30" | "90" | "180" | "flexible";

export interface PlanInfo {
  id: PlanId;
  label: string;
  days: number;
  blurb: string;
}

export const PLANS: readonly PlanInfo[] = [
  { id: "30", label: "30 days", days: 30, blurb: "A focused sprint: about 9 chapters a day." },
  { id: "90", label: "90 days", days: 90, blurb: "A steady rhythm: 2 to 3 chapters a day." },
  { id: "180", label: "180 days", days: 180, blurb: "Slow and gentle: 1 to 2 chapters a day." },
  { id: "flexible", label: "Flexible pace", days: TOTAL_CHAPTERS, blurb: "One chapter at a time, no calendar." },
];

export const DEFAULT_PLAN: PlanId = "90";
export const isPlanId = (v: unknown): v is PlanId => PLANS.some((p) => p.id === v);
export const getPlan = (id: PlanId): PlanInfo => PLANS.find((p) => p.id === id)!;

/** A day's reading: a run of consecutive chapters. */
export type Reading = readonly ChapterRef[];

const cache = new Map<PlanId, Reading[]>();

/** Splits all 260 chapters evenly across the plan's days (never empty). */
export function getPlanDays(id: PlanId): Reading[] {
  const hit = cache.get(id);
  if (hit) return hit;
  const { days } = getPlan(id);
  const out: Reading[] = Array.from({ length: days }, (_, i) =>
    ALL_CHAPTERS.slice(
      Math.floor((i * TOTAL_CHAPTERS) / days),
      Math.floor(((i + 1) * TOTAL_CHAPTERS) / days),
    ),
  );
  cache.set(id, out);
  return out;
}

/** "John 3", or just "Jude" for one-chapter books. */
export const chapterLabel = (r: ChapterRef): string =>
  BOOKS_BY_ID.get(r.bookId)!.chapters === 1 ? r.bookName : `${r.bookName} ${r.chapter}`;

/** "John 3", "John 3–5", "John 21 – Acts 2" or "Jude". */
export function readingLabel(reading: Reading): string {
  const first = reading[0];
  const last = reading[reading.length - 1];
  if (first.index === last.index) return chapterLabel(first);
  if (first.bookId === last.bookId) return `${first.bookName} ${first.chapter}–${last.chapter}`;
  return `${chapterLabel(first)} – ${chapterLabel(last)}`;
}

export function readingProgress(reading: Reading, completed: CompletedMap) {
  const done = reading.filter((c) => completed[chapterKeyOf(c)]).length;
  return { done, total: reading.length, complete: done === reading.length };
}

/**
 * The plan day to show as "today": the first day that still has unread
 * chapters. It follows the reader, not the calendar, so missed days never pile up.
 * Returns 1-based; when everything is read, the final day.
 */
export function nextUnfinishedDay(id: PlanId, completed: CompletedMap): number {
  const days = getPlanDays(id);
  const i = days.findIndex((r) => !readingProgress(r, completed).complete);
  return i === -1 ? days.length : i + 1;
}

export type PaceStatus = "ahead" | "on-track" | "catching-up";

/**
 * A gentle comparison with the plan's calendar. Flexible plans have none.
 * Only used for friendly wording, never for warnings.
 */
export function paceStatus(
  id: PlanId,
  planStart: DateKey | null,
  today: DateKey,
  completedCount: number,
): { status: PaceStatus; chaptersFromPace: number } | null {
  if (id === "flexible" || !planStart) return null;
  const { days } = getPlan(id);
  const dayToday = Math.min(Math.max(daysBetween(planStart, today) + 1, 1), days);
  const expected = Math.floor((dayToday * TOTAL_CHAPTERS) / days);
  const diff = completedCount - expected;
  const perDay = Math.ceil(TOTAL_CHAPTERS / days);
  const status: PaceStatus = diff >= perDay ? "ahead" : diff >= 0 ? "on-track" : "catching-up";
  return { status, chaptersFromPace: diff };
}
