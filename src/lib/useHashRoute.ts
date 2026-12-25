import { useEffect, useState } from "react";
import type { IconName } from "../components/Icon";

export type Route = "today" | "progress" | "testament" | "reflections" | "bookmarks" | "prayers" | "search" | "settings";

export const ROUTES: readonly { id: Route; label: string; icon: IconName }[] = [
  { id: "today", label: "Today", icon: "sun" },
  { id: "progress", label: "My Progress", icon: "sprout" },
  { id: "testament", label: "New Testament", icon: "book" },
  { id: "reflections", label: "Reflections", icon: "pen" },
  { id: "bookmarks", label: "Bookmarks", icon: "bookmark" },
  { id: "prayers", label: "Prayers", icon: "hands" },
  { id: "search", label: "Search", icon: "search" },
  { id: "settings", label: "Settings", icon: "sliders" },
];

const parse = (): Route => {
  const id = window.location.hash.replace(/^#\/?/, "");
  return ROUTES.some((r) => r.id === id) ? (id as Route) : "today";
};

/** Tiny hash router: links are plain <a href="#progress">, so back/forward just work. */
export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(parse);
  useEffect(() => {
    const onChange = () => setRoute(parse());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}
