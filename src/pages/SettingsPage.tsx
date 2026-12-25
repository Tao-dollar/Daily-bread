import { useEffect, useState } from "react";
import { Button } from "../components/Button";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { PLANS } from "../lib/plans";
import type { AppApi } from "../state/useAppState";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export function SettingsPage({ app }: { app: AppApi }) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupStatus, setBackupStatus] = useState("");
  const [reminderStatus, setReminderStatus] = useState("");
  const [pauseDate, setPauseDate] = useState(app.today);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  const installApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const enableReminder = async (enabled: boolean) => {
    if (enabled) {
      if (!("Notification" in window)) {
        setReminderStatus("Notifications aren't supported by this browser.");
        return;
      }
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setReminderStatus("Notification permission wasn't granted.");
        app.setReminder(false, app.state.reminderTime);
        return;
      }
    }
    app.setReminder(enabled, app.state.reminderTime);
    setReminderStatus(enabled ? "Reminder enabled." : "Reminder disabled.");
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(app.state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `daily-bread-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = async (file: File | undefined) => {
    if (!file) return;
    try {
      const state = JSON.parse(await file.text()) as unknown;
      if (
        typeof state !== "object"
        || state === null
        || !("version" in state)
        || state.version !== 1
        || !("completed" in state)
        || typeof state.completed !== "object"
        || state.completed === null
        || !("reflections" in state)
        || !Array.isArray(state.reflections)
      ) {
        setBackupStatus("That file isn't a valid Daily Bread backup.");
        return;
      }
      app.restore(state);
      setBackupStatus("Backup restored.");
    } catch {
      setBackupStatus("That file wasn't a valid Daily Bread backup.");
    }
  };

  return (
    <div className="page">
      <header className="page-head">
        <h1>Settings</h1>
        <p className="muted">Pick a pace that fits your life. You can change it anytime.</p>
      </header>

      <fieldset className="card plan-group">
        <legend className="h3">Reading pace</legend>
        {PLANS.map((p) => (
          <label key={p.id} className={`plan-option ${app.state.plan === p.id ? "is-selected" : ""}`}>
            <input type="radio" name="plan" value={p.id} checked={app.state.plan === p.id} onChange={() => app.setPlan(p.id)} />
            <span className="stack" style={{ ["--gap" as string]: "0.1rem" }}>
              <strong>{p.label}</strong>
              <span className="muted small">{p.blurb}</span>
            </span>
          </label>
        ))}
        <p className="muted small">Switching pace never changes the chapters you've already read.</p>
      </fieldset>

      <fieldset className="card plan-group">
        <legend className="h3">Appearance</legend>
        {([
          ["light", "Light"],
          ["dark", "Dark"],
          ["sepia", "Sepia"],
        ] as const).map(([theme, label]) => (
          <label key={theme} className={`plan-option ${app.state.theme === theme ? "is-selected" : ""}`}>
            <input type="radio" name="theme" checked={app.state.theme === theme} onChange={() => app.setTheme(theme)} />
            <strong>{label}</strong>
          </label>
        ))}
      </fieldset>

      <fieldset className="card plan-group">
        <legend className="h3">Pause streak for a day</legend>
        <p className="muted small">Paused days won't break your streak. Reading progress is unchanged.</p>
        <label className="row" style={{ justifyContent: "space-between" }}>
          <span className="label">Date</span>
          <input className="field reminder-time" type="date" value={pauseDate} onChange={(event) => setPauseDate(event.target.value)} />
        </label>
        <div><Button variant="ghost" icon="calendar" disabled={!pauseDate || app.state.pausedDates.includes(pauseDate)} onClick={() => app.pauseStreakDate(pauseDate)}>Pause this date</Button></div>
        {app.state.pausedDates.map((date) => (
          <div className="row" key={date} style={{ justifyContent: "space-between" }}>
            <span>{new Date(`${date}T12:00:00`).toLocaleDateString()}</span>
            <Button variant="ghost" onClick={() => app.removeStreakPause(date)}>Remove pause</Button>
          </div>
        ))}
      </fieldset>

      <fieldset className="card plan-group">
        <legend className="h3">Daily reminder</legend>
        <label className="plan-option">
          <input
            type="checkbox"
            checked={app.state.reminderEnabled}
            onChange={(event) => void enableReminder(event.target.checked)}
          />
          <span className="stack" style={{ ["--gap" as string]: "0.1rem" }}>
            <strong>Remind me to read</strong>
            <span className="muted small">Browser notifications work while this site is open.</span>
          </span>
        </label>
        <label className="row" style={{ justifyContent: "space-between" }}>
          <span className="label">Time</span>
          <input
            className="field reminder-time"
            type="time"
            value={app.state.reminderTime}
            onChange={(event) => app.setReminder(app.state.reminderEnabled, event.target.value)}
          />
        </label>
        {reminderStatus && <p className="muted small" role="status">{reminderStatus}</p>}
      </fieldset>

      <section className="card stack" aria-labelledby="install-h">
        <h2 id="install-h">Install Daily Bread</h2>
        <p className="muted">
          {installPrompt ? "Install the app for quicker access and a dedicated home-screen experience." : "Use your browser menu to install or add Daily Bread to your home screen."}
        </p>
        {installPrompt && <div><Button variant="primary" icon="external" onClick={() => void installApp()}>Install app</Button></div>}
      </section>

      <section className="card stack" aria-labelledby="backup-h">
        <h2 id="backup-h">Backup and restore</h2>
        <p className="muted">Download a JSON copy of progress, reflections, and bookmarks. Restore it by choosing the file later.</p>
        <div className="row">
          <Button variant="ghost" icon="external" onClick={exportBackup}>Download backup</Button>
          <label className="btn btn--ghost">
            Restore backup
            <input className="visually-hidden" type="file" accept="application/json,.json" onChange={(event) => void importBackup(event.target.files?.[0])} />
          </label>
        </div>
        {backupStatus && <p className="muted small" role="status">{backupStatus}</p>}
      </section>

      <section className="card stack" aria-labelledby="reset-h">
        <h2 id="reset-h">Reset progress</h2>
        <p className="muted">Clears every chapter you've marked, your streak, reflections, bookmarks and reminder settings. Your progress is only stored in this browser, so there's no way to get it back.</p>
        <div><Button variant="danger" icon="trash" onClick={() => setConfirmReset(true)}>Reset progress</Button></div>
      </section>

      <ConfirmDialog
        open={confirmReset}
        danger
        title="Start over from the beginning?"
        body="All your read chapters, streak, reflections, bookmarks and reminder settings will be cleared. This can't be undone."
        confirmLabel="Yes, reset everything"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => { app.reset(); setConfirmReset(false); window.location.hash = "today"; }}
      />
    </div>
  );
}
