import { addDays, toDateKey, type DateKey } from "./dates";

/** "Today", "Yesterday", or "Dec 11". Accepts a day key or an ISO timestamp. */
export function relativeDay(when: string, today: DateKey): string {
  const key = when.length === 10 ? when : toDateKey(when);
  if (key === today) return "Today";
  if (key === addDays(today, -1)) return "Yesterday";
  return new Date(`${key}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
