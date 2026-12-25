import { useCallback, useEffect, useMemo, useReducer, useState } from "react";
import { toDateKey } from "../lib/dates";
import type { PlanId } from "../lib/plans";
import { appReducer, createInitialState, type Bookmark, type Prayer, type Reflection, type ThemeId } from "./appState";
import { selectStats } from "./selectors";
import { STORAGE_KEY, loadState, saveState, sanitizeState } from "./storage";

/** randomUUID needs a secure context; fall back for plain-http LAN testing. */
const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;

/**
 * The app's single source of truth. Loads from localStorage after mount
 * ("loading" -> "ready"), saves on every change, and stays in sync across tabs.
 */
export type AppApi = ReturnType<typeof useAppState>;

export function useAppState() {
  const [state, dispatch] = useReducer(appReducer, undefined, createInitialState);
  const [status, setStatus] = useState<"loading" | "ready">("loading");
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    const saved = loadState();
    if (saved) dispatch({ type: "HYDRATE", state: saved });
    setStatus("ready");

    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      dispatch({ type: "HYDRATE", state: loadState() ?? createInitialState() });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (status === "ready") setSaveFailed(!saveState(state));
  }, [state, status]);

  const today = toDateKey();
  const stats = useMemo(() => selectStats(state, today), [state, today]);

  const setChapters = useCallback(
    (keys: string[], read: boolean) =>
      dispatch({ type: "SET_CHAPTERS", keys, read, now: new Date().toISOString() }),
    [],
  );

  const actions = useMemo(
    () => ({
      setChapters,
      toggleChapter: (key: string, read: boolean) => setChapters([key], read),
      setPlan: (plan: PlanId) => dispatch({ type: "SET_PLAN", plan, now: new Date().toISOString() }),
      dismissMilestone: () => dispatch({ type: "DISMISS_MILESTONE" }),
      saveReflection: (r: Omit<Reflection, "id" | "date"> & { id?: string }) =>
        dispatch({
          type: "SAVE_REFLECTION",
          reflection: { ...r, id: r.id ?? newId(), date: toDateKey() },
        }),
      deleteReflection: (id: string) => dispatch({ type: "DELETE_REFLECTION", id }),
      saveBookmark: (b: Omit<Bookmark, "id" | "createdAt"> & { id?: string }) =>
        dispatch({
          type: "SAVE_BOOKMARK",
          bookmark: { ...b, id: b.id ?? newId(), createdAt: new Date().toISOString() },
        }),
      deleteBookmark: (id: string) => dispatch({ type: "DELETE_BOOKMARK", id }),
      savePrayer: (prayer: Omit<Prayer, "id" | "createdAt" | "answeredAt"> & { id?: string }) =>
        dispatch({ type: "SAVE_PRAYER", prayer: { ...prayer, id: prayer.id ?? newId(), createdAt: new Date().toISOString(), answeredAt: null } }),
      togglePrayer: (id: string, answered: boolean) =>
        dispatch({ type: "TOGGLE_PRAYER", id, answeredAt: answered ? new Date().toISOString() : null }),
      deletePrayer: (id: string) => dispatch({ type: "DELETE_PRAYER", id }),
      pauseStreakDate: (date: string) => dispatch({ type: "PAUSE_STREAK_DATE", date }),
      removeStreakPause: (date: string) => dispatch({ type: "REMOVE_STREAK_PAUSE", date }),
      setTheme: (theme: ThemeId) => dispatch({ type: "SET_THEME", theme }),
      setReminder: (enabled: boolean, time: string) =>
        dispatch({ type: "SET_REMINDER", enabled, time }),
      restore: (state: unknown) => dispatch({ type: "RESTORE", state: sanitizeState(state) }),
      reset: () => dispatch({ type: "RESET" }),
    }),
    [setChapters],
  );

  return { state, stats, status, saveFailed, today, ...actions };
}
