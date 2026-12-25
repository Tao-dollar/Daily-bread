import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { Icon } from "../components/Icon";
import { ProgressBar } from "../components/ProgressBar";
import { ProgressRing } from "../components/ProgressRing";
import { ReadingHeatmap } from "../components/ReadingHeatmap";
import { BOOKS, TOTAL_CHAPTERS } from "../data/books";
import { plural, relativeDay } from "../lib/format";
import { chapterLabel, getPlan, paceStatus } from "../lib/plans";
import { CHAPTER_BY_KEY, MILESTONES, bookProgress } from "../lib/progress";
import type { BookGroup } from "../types";
import type { AppApi } from "../state/useAppState";

const GROUPS = [...new Set(BOOKS.map((b) => b.group))] as BookGroup[];

export function ProgressPage({ app }: { app: AppApi }) {
  const { state, stats, today } = app;

  if (!stats.started) {
    return (
      <div className="page">
        <header className="page-head"><h1>My Progress</h1></header>
        <EmptyState icon="sprout" title="Nothing to show yet" action={<a className="btn btn--primary" href="#today">Go to Today</a>}>
          Mark your first chapter as read and your progress will grow here.
        </EmptyState>
      </div>
    );
  }

  const plan = getPlan(state.plan);
  const pace = paceStatus(state.plan, state.planStart, today, stats.completedCount);
  const paceText = !pace
    ? "Flexible pace: no calendar, no pressure."
    : pace.status === "ahead" ? `You're a little ahead of your ${plan.label} plan. Nice.`
    : pace.status === "on-track" ? `Right on pace with your ${plan.label} plan.`
    : `A few chapters to go to match your ${plan.label} pace. Whenever you're ready.`;
  const history = Object.entries(state.completed)
    .map(([key, at]) => ({ key, at, ref: CHAPTER_BY_KEY.get(key) }))
    .filter((item): item is { key: string; at: string; ref: NonNullable<typeof item.ref> } => !!item.ref)
    .sort((a, b) => b.at.localeCompare(a.at));
  const monthPrefix = today.slice(0, 7);
  const monthEntries = history.filter((item) => item.at.slice(0, 10).startsWith(monthPrefix));

  return (
    <div className="page">
      <header className="page-head">
        <h1>My Progress</h1>
        <p className="muted">{paceText}</p>
      </header>

      <section className="card stack" aria-label="Overall progress">
        <div className="row" style={{ ["--gap" as string]: "1.5rem" }}>
          <ProgressRing value={stats.completedCount / TOTAL_CHAPTERS} size={150} stroke={14} tone="gold" label="New Testament progress" valueText={`${stats.percent} percent, ${stats.completedCount} of ${TOTAL_CHAPTERS} chapters`}>
            <span className="big-number" style={{ fontSize: "2.4rem" }}>{stats.percent}%</span>
          </ProgressRing>
          <div className="stack" style={{ ["--gap" as string]: "0.3rem" }}>
            <p className="big-number" style={{ fontSize: "2rem" }}>{stats.completedCount} of {TOTAL_CHAPTERS}</p>
            <p className="muted">chapters read, {plural(stats.remaining, "chapter")} to go</p>
          </div>
        </div>
      </section>

      <section className="grid-auto" aria-label="Highlights">
        <div className="card card--soft stat"><Icon name="flame" /><strong>{plural(stats.streak.current, "day")}</strong><span className="muted small">current streak (best: {stats.streak.best})</span></div>
        <div className="card card--soft stat"><Icon name="check" /><strong>{plural(stats.readTodayCount, "chapter")}</strong><span className="muted small">read today</span></div>
        <div className="card card--soft stat">
          <Icon name="calendar" />
          <strong>{stats.lastRead ? chapterLabel(stats.lastRead.ref) : "None yet"}</strong>
          <span className="muted small">{stats.lastRead ? `last read · ${relativeDay(stats.lastRead.at, today)}` : "most recent reading"}</span>
        </div>
      </section>

      <ReadingHeatmap completed={state.completed} />

      <section className="card stack" aria-labelledby="monthly-recap">
        <h2 id="monthly-recap">Monthly recap</h2>
        <div className="grid-auto">
          <div className="card card--soft stat"><Icon name="check" /><strong>{monthEntries.length}</strong><span className="muted small">chapters this month</span></div>
          <div className="card card--soft stat"><Icon name="calendar" /><strong>{new Set(monthEntries.map((item) => item.at.slice(0, 10))).size}</strong><span className="muted small">reading days</span></div>
        </div>
      </section>

      <section className="card stack" aria-labelledby="history">
        <h2 id="history">Reading history</h2>
        {history.length === 0 ? (
          <p className="muted">No completed chapters yet.</p>
        ) : (
          <ul className="list">
            {history.slice(0, 20).map((item) => (
              <li key={item.key} className="list-row">
                <span className="check is-read" aria-hidden="true"><Icon name="check" size={18} /></span>
                <span className="list-main">{chapterLabel(item.ref)}</span>
                <span className="muted small">{new Date(item.at).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card stack" aria-labelledby="miles">
        <h2 id="miles">Milestones</h2>
        <ul className="list">
          {MILESTONES.map((m) => {
            const need = Math.ceil((m * TOTAL_CHAPTERS) / 100);
            const reached = stats.completedCount >= need;
            return (
              <li key={m} className="list-row">
                <span className={`check ${reached ? "is-read" : ""}`} aria-hidden="true">{reached && <Icon name="check" size={18} />}</span>
                <span className="list-main">{m}%<span className="muted small"> · {need} chapters</span></span>
                <span className={`small ${reached ? "" : "muted"}`}>{reached ? "Reached" : `${plural(need - stats.completedCount, "chapter")} away`}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="card stack" aria-labelledby="by-group">
        <h2 id="by-group">By section</h2>
        {GROUPS.map((g) => {
          const books = BOOKS.filter((b) => b.group === g);
          const done = books.reduce((n, b) => n + bookProgress(state.completed, b).done, 0);
          const total = books.reduce((n, b) => n + b.chapters, 0);
          return (
            <div key={g} className="stack" style={{ ["--gap" as string]: "0.4rem" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="label">{g}</span><span className="muted small">{done} of {total}</span>
              </div>
              <ProgressBar value={done / total} label={g} valueText={`${done} of ${total} chapters`} />
            </div>
          );
        })}
        <Button variant="ghost" onClick={() => (window.location.hash = "testament")}>See every book</Button>
      </section>
    </div>
  );
}
