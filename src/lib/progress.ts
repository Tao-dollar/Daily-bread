import { ALL_CHAPTERS, TOTAL_CHAPTERS, chapterKeyOf } from "../data/books";
import type { Book, ChapterRef } from "../types";

/** chapter key -> ISO timestamp of when it was marked read. */
export type CompletedMap = Readonly<Record<string, string>>;

export const MILESTONES = [10, 25, 50, 75, 100] as const;

export const CHAPTER_BY_KEY: ReadonlyMap<string, ChapterRef> = new Map(
  ALL_CHAPTERS.map((c) => [chapterKeyOf(c), c]),
);

/** Whole-number percent. Floors, so 99.6% never shows as 100%. */
export const percentOf = (done: number, total = TOTAL_CHAPTERS): number =>
  total === 0 ? 0 : Math.floor((done / total) * 100);

export interface BookProgress {
  done: number;
  total: number;
  percent: number;
  complete: boolean;
}

export function bookProgress(completed: CompletedMap, book: Book): BookProgress {
  let done = 0;
  for (let ch = 1; ch <= book.chapters; ch++) {
    if (completed[`${book.id}:${ch}`]) done++;
  }
  return { done, total: book.chapters, percent: percentOf(done, book.chapters), complete: done === book.chapters };
}

/**
 * The highest milestone crossed going from `prevCount` to `nextCount`
 * chapters that hasn't been celebrated yet, or null.
 */
export function newlyReachedMilestone(
  prevCount: number,
  nextCount: number,
  celebrated: readonly number[],
): number | null {
  const crossed = MILESTONES.filter(
    (m) => prevCount * 100 < m * TOTAL_CHAPTERS && nextCount * 100 >= m * TOTAL_CHAPTERS && !celebrated.includes(m),
  );
  return crossed.length ? crossed[crossed.length - 1] : null;
}

/** All milestones crossed by `count` chapters (used to mark them celebrated). */
export const milestonesAtOrBelow = (count: number): number[] =>
  MILESTONES.filter((m) => count * 100 >= m * TOTAL_CHAPTERS);

/** The most recently marked chapter, or null. */
export function findLastRead(completed: CompletedMap): { ref: ChapterRef; at: string } | null {
  let best: { key: string; at: string } | null = null;
  for (const [key, at] of Object.entries(completed)) {
    if (!best || at > best.at) best = { key, at };
  }
  const ref = best && CHAPTER_BY_KEY.get(best.key);
  return best && ref ? { ref, at: best.at } : null;
}
