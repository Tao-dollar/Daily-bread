import { useEffect, useState } from "react";
import { Button, IconButton } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { Icon } from "../components/Icon";
import { ProgressRing } from "../components/ProgressRing";
import { ReflectionForm } from "../components/ReflectionForm";
import { bibleUrl, chapterKeyOf } from "../data/books";
import { chapterLabel, getPlan, getPlanDays, nextUnfinishedDay, readingLabel, readingProgress } from "../lib/plans";
import { plural } from "../lib/format";
import type { AppApi } from "../state/useAppState";

const NUDGES = ["Small steps count.", "One chapter closer.", "You're building a habit.", "Keep going. You've got this."];
const DONE = ["You showed up today.", "That's one more day of showing up.", "Nicely done. That counts."];

export function TodayPage({ app }: { app: AppApi }) {
  const { state, stats } = app;
  const plan = getPlan(state.plan);
  const days = getPlanDays(state.plan);
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => setPicked(null), [state.plan]);

  const day = picked ?? nextUnfinishedDay(state.plan, state.completed);
  const reading = days[day - 1];
  const label = readingLabel(reading);
  const { done, total, complete } = readingProgress(reading, state.completed);
  const keys = reading.map(chapterKeyOf);
  const go = (d: number) => setPicked(Math.min(Math.max(d, 1), days.length));

  if (!stats.started && picked === null) {
    return (
      <div className="page">
        <EmptyState
          icon="sprout"
          title="Your story starts here"
          action={
            <div className="row" style={{ justifyContent: "center" }}>
              <Button variant="primary" size="lg" onClick={() => setPicked(1)}>Start with {readingLabel(days[0])}</Button>
              <a className="btn btn--ghost" href="#settings">Choose a different pace</a>
            </div>
          }
        >
          The New Testament has 260 chapters. Your plan: {plan.label}. {plan.blurb} Read a little, check it off, and watch it add up.
        </EmptyState>
      </div>
    );
  }

  const dayText = plan.id === "flexible" ? `Chapter ${day} of ${days.length}` : `Day ${day} of ${days.length}`;
  const streakText = stats.streak.readToday
    ? `${plural(stats.streak.current, "day")} in a row`
    : stats.streak.current > 0 ? `${plural(stats.streak.current, "day")} in a row. Read today to keep it going.` : "Read today to start a streak";

  return (
    <div className="page">
      <header className="page-head">
        <h1>Today</h1>
        <p className="muted">{stats.finished ? "You've read the whole New Testament. Read anything again, anytime." : `${dayText} · ${plan.label} plan`}</p>
      </header>

      <section className="card card--hero on-dark" aria-labelledby="today-reading">
        <div className="hero-grid">
          <ProgressRing value={done / total} size={140} stroke={13} label="Today's reading progress" valueText={`${done} of ${plural(total, "chapter")} read`}>
            <span className="big-number" style={{ fontSize: "2.1rem" }}>{done}/{total}</span>
            <span className="small">read</span>
          </ProgressRing>

          <div className="stack" style={{ ["--gap" as string]: "0.7rem" }}>
            <h2 id="today-reading" className="hero-title">{label}</h2>
            <p>{complete ? DONE[day % DONE.length] : NUDGES[day % NUDGES.length]}</p>
            <span className="chip chip--gold" style={{ alignSelf: "flex-start" }}><Icon name="flame" size={16} />{streakText}</span>
          </div>
        </div>

        <div className="row hero-actions">
          {complete ? (
            <>
              {day < days.length && <Button variant="gold" size="lg" icon="chevron-right" onClick={() => go(day + 1)}>Next reading</Button>}
              <Button variant="ghost" icon="undo" onClick={() => app.setChapters(keys, false)}>Mark as unread</Button>
            </>
          ) : (
            <Button variant="gold" size="lg" icon="check" onClick={() => { app.setChapters(keys, true); setPicked(day); }}>Mark as read</Button>
          )}
          <span className="row" style={{ ["--gap" as string]: "0.5rem", marginLeft: "auto" }}>
            <IconButton icon="chevron-left" label="Previous reading" disabled={day <= 1} onClick={() => go(day - 1)} />
            <IconButton icon="chevron-right" label="Next reading" disabled={day >= days.length} onClick={() => go(day + 1)} />
          </span>
        </div>
      </section>

      <section className="card stack" aria-labelledby="passages">
        <h3 id="passages">Chapters in this reading</h3>
        <ul className="list">
          {reading.map((c) => {
            const read = !!state.completed[chapterKeyOf(c)];
            const name = chapterLabel(c);
            return (
              <li key={c.index} className="list-row">
                <button
                  type="button"
                  className={`check ${read ? "is-read" : ""}`}
                  aria-pressed={read}
                  aria-label={`${name}, ${read ? "read" : "not read yet"}`}
                  onClick={() => app.toggleChapter(chapterKeyOf(c), !read)}
                >
                  {read && <Icon name="check" size={18} />}
                </button>
                <span className="list-main">{name}</span>
                <button
                  type="button"
                  className={`icon-btn bookmark-btn ${app.state.bookmarks.some((b) => b.chapterKey === chapterKeyOf(c)) ? "is-saved" : ""}`}
                  aria-label={`${app.state.bookmarks.some((b) => b.chapterKey === chapterKeyOf(c)) ? "Remove bookmark from" : "Bookmark"} ${name}`}
                  onClick={() => {
                    const existing = app.state.bookmarks.find((b) => b.chapterKey === chapterKeyOf(c));
                    if (existing) app.deleteBookmark(existing.id);
                    else app.saveBookmark({ chapterKey: chapterKeyOf(c), passage: name, note: "" });
                  }}
                >
                  <Icon name="bookmark" size={18} />
                </button>
                <a className="link-btn" href={bibleUrl(c.bookName, c.chapter)} target="_blank" rel="noopener noreferrer" aria-label={`Open ${name} in a new tab`}>
                  Read online <Icon name="external" size={16} />
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <ReflectionForm passage={label} onSave={(v) => app.saveReflection({ passage: label, ...v })} />
    </div>
  );
}
