import { AppShell } from "./components/AppShell";
import { LoadingScreen } from "./components/LoadingScreen";
import { MilestoneCelebration } from "./components/MilestoneCelebration";
import { useHashRoute } from "./lib/useHashRoute";
import { ProgressPage } from "./pages/ProgressPage";
import { ReflectionsPage } from "./pages/ReflectionsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { TestamentPage } from "./pages/TestamentPage";
import { TodayPage } from "./pages/TodayPage";
import { BookmarksPage } from "./pages/BookmarksPage";
import { PrayersPage } from "./pages/PrayersPage";
import { SearchPage } from "./pages/SearchPage";
import { useAppState } from "./state/useAppState";
import { useEffect } from "react";
import { toDateKey } from "./lib/dates";

export function App() {
  const route = useHashRoute();
  const app = useAppState();

  useEffect(() => {
    document.documentElement.dataset.theme = app.state.theme;
  }, [app.state.theme]);

  useEffect(() => {
    if (!app.state.reminderEnabled || !("Notification" in window)) return;
    const checkReminder = () => {
      const now = new Date();
      const [hours, minutes] = app.state.reminderTime.split(":").map(Number);
      const reminderMinutes = hours * 60 + minutes;
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      if (nowMinutes < reminderMinutes) return;
      const notificationKey = `daily-bread:reminder:${toDateKey()}:${app.state.reminderTime}`;
      if (localStorage.getItem(notificationKey) || Notification.permission !== "granted") return;
      new Notification("Daily Bread", { body: "A new chapter is waiting whenever you're ready.", tag: "daily-bread-reminder" });
      localStorage.setItem(notificationKey, "1");
    };
    const timer = window.setInterval(checkReminder, 30_000);
    checkReminder();
    return () => window.clearInterval(timer);
  }, [app.state.reminderEnabled, app.state.reminderTime]);

  if (app.status === "loading") return <LoadingScreen />;

  return (
    <AppShell route={route} streak={app.stats.streak.current} saveFailed={app.saveFailed}>
      {route === "today" && <TodayPage app={app} />}
      {route === "progress" && <ProgressPage app={app} />}
      {route === "testament" && <TestamentPage app={app} />}
      {route === "reflections" && <ReflectionsPage app={app} />}
      {route === "bookmarks" && <BookmarksPage app={app} />}
      {route === "prayers" && <PrayersPage app={app} />}
      {route === "search" && <SearchPage app={app} />}
      {route === "settings" && <SettingsPage app={app} />}
      <MilestoneCelebration milestone={app.state.pendingMilestone} onClose={app.dismissMilestone} />
    </AppShell>
  );
}
