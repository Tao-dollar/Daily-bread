/** Date helpers. Everything uses the reader's LOCAL calendar day ("YYYY-MM-DD"). */

const pad = (n: number) => String(n).padStart(2, "0");

export type DateKey = string;

export const toDateKey = (d: Date | string | number = new Date()): DateKey => {
  const x = new Date(d);
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
};

const parts = (key: DateKey) => key.split("-").map(Number) as [number, number, number];

/** Whole-day counter, safe across daylight-saving changes. */
export const dayNumber = (key: DateKey): number => {
  const [y, m, d] = parts(key);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
};

export const addDays = (key: DateKey, n: number): DateKey => {
  const [y, m, d] = parts(key);
  return toDateKey(new Date(y, m - 1, d + n));
};

export const daysBetween = (from: DateKey, to: DateKey): number =>
  dayNumber(to) - dayNumber(from);
