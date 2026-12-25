/** Groupings used to organise the New Testament in the UI. */
export type BookGroup =
  | "Gospels"
  | "History"
  | "Paul's letters"
  | "General letters"
  | "Prophecy";

export interface Book {
  /** Stable slug, e.g. "1-corinthians". Used in storage keys and URLs. */
  id: string;
  name: string;
  chapters: number;
  group: BookGroup;
}

/** A single chapter in the whole New Testament, in reading order. */
export interface ChapterRef {
  bookId: string;
  bookName: string;
  chapter: number;
  /** 0-based position across the whole New Testament (0..259). */
  index: number;
}

/** Storage key for a chapter, e.g. "john:3". */
export type ChapterKey = `${string}:${number}`;
