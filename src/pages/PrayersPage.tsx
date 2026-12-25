import { useState } from "react";
import { Button, IconButton } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { Icon } from "../components/Icon";
import type { AppApi } from "../state/useAppState";

export function PrayersPage({ app }: { app: AppApi }) {
  const [text, setText] = useState("");

  const save = () => {
    const clean = text.trim();
    if (!clean) return;
    app.savePrayer({ text: clean });
    setText("");
  };

  return (
    <div className="page">
      <header className="page-head">
        <h1>Prayer Journal</h1>
        <p className="muted">Keep requests private on this device and mark them answered in your own time.</p>
      </header>

      <section className="card stack" aria-labelledby="new-prayer">
        <h2 id="new-prayer">Add a prayer</h2>
        <textarea className="field" rows={4} value={text} onChange={(event) => setText(event.target.value)} placeholder="What is on your heart?" />
        <div><Button variant="primary" icon="hands" disabled={!text.trim()} onClick={save}>Save prayer</Button></div>
      </section>

      {app.state.prayers.length === 0 ? (
        <EmptyState icon="hands" title="No prayers saved yet">Your first prayer can start here.</EmptyState>
      ) : (
        <section className="stack" aria-label="Saved prayers">
          {app.state.prayers.map((prayer) => (
            <article key={prayer.id} className="card stack">
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className={`chip ${prayer.answeredAt ? "chip--gold" : ""}`}>
                  <Icon name={prayer.answeredAt ? "check" : "hands"} size={16} />
                  {prayer.answeredAt ? "Answered" : "Request"}
                </span>
                <div className="row" style={{ ["--gap" as string]: "0.35rem" }}>
                  <IconButton
                    icon={prayer.answeredAt ? "undo" : "check"}
                    label={prayer.answeredAt ? "Reopen prayer" : "Mark prayer answered"}
                    onClick={() => app.togglePrayer(prayer.id, !prayer.answeredAt)}
                  />
                  <IconButton icon="trash" label="Delete prayer" onClick={() => app.deletePrayer(prayer.id)} />
                </div>
              </div>
              <p className="pre">{prayer.text}</p>
              <span className="muted small">
                Saved {new Date(prayer.createdAt).toLocaleDateString()}
                {prayer.answeredAt ? ` · Answered ${new Date(prayer.answeredAt).toLocaleDateString()}` : ""}
              </span>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
