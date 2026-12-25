import { TOTAL_CHAPTERS } from "../data/books";
import { toDateKey, type DateKey } from "../lib/dates";
import { DEFAULT_PLAN, type PlanId } from "../lib/plans";
import {
  CHAPTER_BY_KEY,
  milestonesAtOrBelow,
  newlyReachedMilestone,
  type CompletedMap,
} from "../lib/progress";

export interface Reflection {
  id: string;
  date: DateKey;
  /** Passage label, e.g. "John 3–5". */
  passage: string;
  stoodOut: string;
  learning: string;
  liveOut: string;
}

export interface Bookmark {
  id: string;
  chapterKey: `${string}:${number}`;
  passage: string;
  note: string;
  createdAt: string;
}

export interface Prayer {
  id: string;
  text: string;
  createdAt: string;
  answeredAt: string | null;
}

export type ThemeId = "light" | "dark" | "sepia";

export interface AppState {
  version: 1;
  completed: CompletedMap;
  plan: PlanId;
  /** Day the current plan began, used only for gentle pace wording. */
  planStart: DateKey | null;
  /** Milestones (10/25/50/75/100) already celebrated, so each fires once. */
  celebrated: number[];
  /** A milestone waiting to be shown; cleared when dismissed. */
  pendingMilestone: number | null;
  reflections: Reflection[];
  bookmarks: Bookmark[];
  reminderEnabled: boolean;
  reminderTime: string;
  prayers: Prayer[];
  pausedDates: string[];
  theme: ThemeId;
}

export type Action =
  | { type: "HYDRATE"; state: AppState }
  | { type: "SET_CHAPTERS"; keys: string[]; read: boolean; now: string }
  | { type: "SET_PLAN"; plan: PlanId; now: string }
  | { type: "DISMISS_MILESTONE" }
  | { type: "SAVE_REFLECTION"; reflection: Reflection }
  | { type: "DELETE_REFLECTION"; id: string }
  | { type: "SAVE_BOOKMARK"; bookmark: Bookmark }
  | { type: "DELETE_BOOKMARK"; id: string }
  | { type: "SET_REMINDER"; enabled: boolean; time: string }
  | { type: "SAVE_PRAYER"; prayer: Prayer }
  | { type: "TOGGLE_PRAYER"; id: string; answeredAt: string | null }
  | { type: "DELETE_PRAYER"; id: string }
  | { type: "PAUSE_STREAK_DATE"; date: string }
  | { type: "REMOVE_STREAK_PAUSE"; date: string }
  | { type: "SET_THEME"; theme: ThemeId }
  | { type: "RESTORE"; state: AppState }
  | { type: "RESET" };

export const createInitialState = (): AppState => ({
  version: 1,
  completed: {},
  plan: DEFAULT_PLAN,
  planStart: null,
  celebrated: [],
  pendingMilestone: null,
  reflections: [],
  bookmarks: [],
  reminderEnabled: false,
  reminderTime: "19:00",
  prayers: [],
  pausedDates: [],
  theme: "light",
});

export function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "HYDRATE":
      return action.state;

    case "SET_CHAPTERS": {
      const completed: Record<string, string> = { ...state.completed };
      for (const key of action.keys) {
        if (!CHAPTER_BY_KEY.has(key)) continue;
        if (action.read) completed[key] ??= action.now; // keep the first read time
        else delete completed[key];
      }
      const prevCount = Object.keys(state.completed).length;
      const nextCount = Object.keys(completed).length;
      if (prevCount === nextCount) return state;

      const reached = newlyReachedMilestone(prevCount, nextCount, state.celebrated);
      const celebrated = action.read
        ? [...new Set([...state.celebrated, ...milestonesAtOrBelow(nextCount)])]
        : state.celebrated;

      return {
        ...state,
        completed,
        celebrated,
        pendingMilestone: reached ?? state.pendingMilestone,
        planStart: state.planStart ?? (action.read ? toDateKey(action.now) : null),
      };
    }

    case "SET_PLAN":
      return state.plan === action.plan
        ? state
        : { ...state, plan: action.plan, planStart: toDateKey(action.now) };

    case "DISMISS_MILESTONE":
      return { ...state, pendingMilestone: null };

    case "SAVE_REFLECTION": {
      const others = state.reflections.filter((r) => r.id !== action.reflection.id);
      return { ...state, reflections: [action.reflection, ...others] };
    }

    case "DELETE_REFLECTION":
      return { ...state, reflections: state.reflections.filter((r) => r.id !== action.id) };

    case "SAVE_BOOKMARK": {
      const others = state.bookmarks.filter((b) => b.id !== action.bookmark.id);
      return { ...state, bookmarks: [action.bookmark, ...others] };
    }

    case "DELETE_BOOKMARK":
      return { ...state, bookmarks: state.bookmarks.filter((b) => b.id !== action.id) };

    case "SET_REMINDER":
      return { ...state, reminderEnabled: action.enabled, reminderTime: action.time };

    case "SAVE_PRAYER": {
      const others = state.prayers.filter((p) => p.id !== action.prayer.id);
      return { ...state, prayers: [action.prayer, ...others] };
    }

    case "TOGGLE_PRAYER":
      return { ...state, prayers: state.prayers.map((p) => p.id === action.id ? { ...p, answeredAt: action.answeredAt } : p) };

    case "DELETE_PRAYER":
      return { ...state, prayers: state.prayers.filter((p) => p.id !== action.id) };

    case "PAUSE_STREAK_DATE":
      return { ...state, pausedDates: [...new Set([...state.pausedDates, action.date])] };

    case "REMOVE_STREAK_PAUSE":
      return { ...state, pausedDates: state.pausedDates.filter((date) => date !== action.date) };

    case "SET_THEME":
      return { ...state, theme: action.theme };

    case "RESTORE":
      return action.state;

    case "RESET":
      return createInitialState();
  }
}

export const isComplete = (s: AppState) => Object.keys(s.completed).length === TOTAL_CHAPTERS;
