import { describe, expect, it } from "vitest";
import { ALL_CHAPTERS, BOOKS, TOTAL_CHAPTERS, chapterKeyOf } from "../data/books";
import { PLANS, getPlanDays, nextUnfinishedDay, paceStatus, readingLabel } from "../lib/plans";
import { newlyReachedMilestone, percentOf } from "../lib/progress";
import { calculateStreak } from "../lib/streak";
import { appReducer, createInitialState } from "../state/appState";
import { selectStats } from "../state/selectors";
import { sanitizeState } from "../state/storage";

const days = (...d: string[]) => new Set(d);
const keys = (n: number) => ALL_CHAPTERS.slice(0, n).map(chapterKeyOf);

describe("New Testament data", () => {
  it("has 27 books in order, 260 chapters, and spells Galatians correctly", () => {
    expect(BOOKS).toHaveLength(27);
    expect(TOTAL_CHAPTERS).toBe(260);
    expect(BOOKS[0].name).toBe("Matthew");
    expect(BOOKS[26].name).toBe("Revelation");
    expect(BOOKS.map((b) => b.name)).toContain("Galatians");
    expect(BOOKS.find((b) => b.name === "Psalms")).toBeUndefined();
  });
});

describe("reading plans", () => {
  it.each(PLANS)("$label covers every chapter once with no empty days", (plan) => {
    const d = getPlanDays(plan.id);
    expect(d).toHaveLength(plan.days);
    expect(d.every((r) => r.length > 0)).toBe(true);
    expect(d.flat().map((c) => c.index)).toEqual([...Array(260).keys()]);
  });

  it("labels readings", () => {
    expect(readingLabel(getPlanDays("90")[0])).toBe("Matthew 1–2");
    expect(readingLabel(getPlanDays("flexible")[239])).toBe("Revelation 2");
  });

  it("follows the reader, not the calendar", () => {
    let s = appReducer(createInitialState(), { type: "SET_CHAPTERS", keys: keys(26), read: true, now: "2026-12-13T08:00:00Z" });
    expect(nextUnfinishedDay("90", s.completed)).toBe(10);
    s = appReducer(s, { type: "SET_CHAPTERS", keys: keys(26), read: false, now: "2026-12-14T08:00:00Z" });
    expect(nextUnfinishedDay("90", s.completed)).toBe(1);
  });

  it("describes pace gently and has none for flexible", () => {
    expect(paceStatus("flexible", "2026-12-01", "2026-12-13", 5)).toBeNull();
    expect(paceStatus("90", "2026-12-01", "2026-12-13", 0)?.status).toBe("catching-up");
    expect(paceStatus("90", "2026-12-13", "2026-12-13", 2)?.status).toBe("on-track");
  });
});

describe("streak", () => {
  it("counts consecutive days ending today", () => {
    expect(calculateStreak(days("2026-12-11", "2026-12-12", "2026-12-13"), "2026-12-13").current).toBe(3);
  });
  it("stays alive until today ends", () => {
    expect(calculateStreak(days("2026-12-11", "2026-12-12"), "2026-12-13").current).toBe(2);
  });
  it("resets after a missed day but remembers the best", () => {
    const r = calculateStreak(days("2026-12-01", "2026-12-02", "2026-12-03", "2026-12-10"), "2026-12-13");
    expect(r.current).toBe(0);
    expect(r.best).toBe(3);
  });
  it("works across month, year and daylight-saving boundaries", () => {
    expect(calculateStreak(days("2026-12-31", "2027-01-01"), "2027-01-01").current).toBe(2);
    expect(calculateStreak(days("2026-03-07", "2026-03-08", "2026-03-09"), "2026-03-09").current).toBe(3);
  });
  it("is derived from reading history, so un-reading removes the day", () => {
    let s = appReducer(createInitialState(), { type: "SET_CHAPTERS", keys: keys(1), read: true, now: new Date().toISOString() });
    expect(selectStats(s).streak.current).toBe(1);
    s = appReducer(s, { type: "SET_CHAPTERS", keys: keys(1), read: false, now: new Date().toISOString() });
    expect(selectStats(s).streak.current).toBe(0);
  });
});

describe("progress and milestones", () => {
  it("floors percentages so 99.6% never reads as 100%", () => {
    expect(percentOf(259)).toBe(99);
    expect(percentOf(260)).toBe(100);
  });
  it("fires each milestone once, even after un-reading and re-reading", () => {
    let s = appReducer(createInitialState(), { type: "SET_CHAPTERS", keys: keys(26), read: true, now: "2026-12-13T08:00:00Z" });
    expect(s.pendingMilestone).toBe(10);
    s = appReducer(s, { type: "DISMISS_MILESTONE" });
    s = appReducer(s, { type: "SET_CHAPTERS", keys: keys(26).slice(25), read: false, now: "2026-12-13T09:00:00Z" });
    s = appReducer(s, { type: "SET_CHAPTERS", keys: keys(26).slice(25), read: true, now: "2026-12-13T10:00:00Z" });
    expect(s.pendingMilestone).toBeNull();
  });
  it("reports the highest milestone crossed in one jump", () => {
    expect(newlyReachedMilestone(0, 130, [])).toBe(50);
  });
  it("completes at 100%", () => {
    const s = appReducer(createInitialState(), { type: "SET_CHAPTERS", keys: keys(260), read: true, now: "2026-12-13T08:00:00Z" });
    expect(selectStats(s).percent).toBe(100);
    expect(s.pendingMilestone).toBe(100);
  });
});

describe("reducer and saved data", () => {
  it("ignores unknown chapters and resets cleanly", () => {
    const s = createInitialState();
    expect(appReducer(s, { type: "SET_CHAPTERS", keys: ["bogus:1"], read: true, now: "2026-12-13T08:00:00Z" })).toBe(s);
    const read = appReducer(s, { type: "SET_CHAPTERS", keys: keys(5), read: true, now: "2026-12-13T08:00:00Z" });
    expect(Object.keys(appReducer(read, { type: "RESET" }).completed)).toHaveLength(0);
  });
  it("drops invalid saved data instead of crashing", () => {
    const s = sanitizeState({ completed: { "john:3": "2026-01-01T00:00:00Z", "john:99": "2026-01-01", "x:1": "bad" }, plan: "nope" });
    expect(Object.keys(s.completed)).toEqual(["john:3"]);
    expect(s.plan).toBe("90");
    expect(sanitizeState("garbage").completed).toEqual({});
  });
});
