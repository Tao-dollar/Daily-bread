import { useState } from "react";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EmptyState } from "../components/EmptyState";
import { IconButton } from "../components/Button";
import { relativeDay } from "../lib/format";
import type { AppApi } from "../state/useAppState";

export function ReflectionsPage({ app }: { app: AppApi }) {
  const [deleting, setDeleting] = useState<string | null>(null);
  const items = app.state.reflections;

  return (
    <div className="page">
      <header className="page-head">
        <h1>Reflections</h1>
        <p className="muted">Notes you've saved after reading. They stay on this device.</p>
      </header>

      {items.length === 0 ? (
        <EmptyState icon="pen" title="No reflections yet" action={<a className="btn btn--primary" href="#today">Go to Today</a>}>
          After a reading, open the reflection prompts on the Today page. Whatever you write shows up here.
        </EmptyState>
      ) : (
        items.map((r) => (
          <article key={r.id} className="card stack" aria-label={`Reflection on ${r.passage}`}>
            <div className="row" style={{ justifyContent: "space-between", flexWrap: "nowrap" }}>
              <div>
                <h2 style={{ fontSize: "1.3rem" }}>{r.passage}</h2>
                <p className="muted small">{relativeDay(r.date, app.today)}</p>
              </div>
              <IconButton icon="trash" label={`Delete reflection on ${r.passage}`} onClick={() => setDeleting(r.id)} />
            </div>
            {([["What stood out", r.stoodOut], ["What I'm learning", r.learning], ["Living it out", r.liveOut]] as const)
              .filter(([, text]) => text.trim())
              .map(([title, text]) => (
                <div key={title}>
                  <p className="label">{title}</p>
                  <p className="pre">{text}</p>
                </div>
              ))}
          </article>
        ))
      )}

      <ConfirmDialog
        open={deleting !== null}
        title="Delete this reflection?"
        body="It will be removed from this device. This can't be undone."
        confirmLabel="Delete"
        cancelLabel="Keep it"
        danger
        onCancel={() => setDeleting(null)}
        onConfirm={() => { if (deleting) app.deleteReflection(deleting); setDeleting(null); }}
      />
    </div>
  );
}
