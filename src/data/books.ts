import type { Book, ChapterKey, ChapterRef } from "../types";

const slug = (name: string) => name.toLowerCase().replace(/\s+/g, "-");

const raw: Array<[name: string, chapters: number, group: Book["group"]]> = [
  ["Matthew", 28, "Gospels"],
  ["Mark", 16, "Gospels"],
  ["Luke", 24, "Gospels"],
  ["John", 21, "Gospels"],
  ["Acts", 28, "History"],
  ["Romans", 16, "Paul's letters"],
  ["1 Corinthians", 16, "Paul's letters"],
  ["2 Corinthians", 13, "Paul's letters"],
  ["Galatians", 6, "Paul's letters"],
  ["Ephesians", 6, "Paul's letters"],
  ["Philippians", 4, "Paul's letters"],
  ["Colossians", 4, "Paul's letters"],
  ["1 Thessalonians", 5, "Paul's letters"],
  ["2 Thessalonians", 3, "Paul's letters"],
  ["1 Timothy", 6, "Paul's letters"],
  ["2 Timothy", 4, "Paul's letters"],
  ["Titus", 3, "Paul's letters"],
  ["Philemon", 1, "Paul's letters"],
  ["Hebrews", 13, "General letters"],
  ["James", 5, "General letters"],
  ["1 Peter", 5, "General letters"],
  ["2 Peter", 3, "General letters"],
  ["1 John", 5, "General letters"],
  ["2 John", 1, "General letters"],
  ["3 John", 1, "General letters"],
  ["Jude", 1, "General letters"],
  ["Revelation", 22, "Prophecy"],
];

/** All 27 New Testament books, in reading order. */
export const BOOKS: readonly Book[] = raw.map(([name, chapters, group]) => ({
  id: slug(name),
  name,
  chapters,
  group,
}));

export const BOOKS_BY_ID: ReadonlyMap<string, Book> = new Map(
  BOOKS.map((b) => [b.id, b]),
);

/** Every chapter, flattened in reading order. */
export const ALL_CHAPTERS: readonly ChapterRef[] = BOOKS.flatMap((book) =>
  Array.from({ length: book.chapters }, (_, i) => ({
    bookId: book.id,
    bookName: book.name,
    chapter: i + 1,
    index: 0,
  })),
).map((ref, index) => ({ ...ref, index }));

export const TOTAL_BOOKS = BOOKS.length; // 27
export const TOTAL_CHAPTERS = ALL_CHAPTERS.length; // 260

export const chapterKey = (bookId: string, chapter: number): ChapterKey =>
  `${bookId}:${chapter}`;

export const chapterKeyOf = (ref: ChapterRef): ChapterKey =>
  chapterKey(ref.bookId, ref.chapter);

/** Public Bible link (BibleGateway, NIV). Opens in a new tab from the UI. */
export const bibleUrl = (bookName: string, chapter: number): string =>
  `https://www.biblegateway.com/passage/?search=${encodeURIComponent(
    `${bookName} ${chapter}`,
  )}&version=NIV`;
