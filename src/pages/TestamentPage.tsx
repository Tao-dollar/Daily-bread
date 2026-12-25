import { Button } from "../components/Button";
import { Icon } from "../components/Icon";
import { ProgressBar } from "../components/ProgressBar";
import { BOOKS, chapterKey } from "../data/books";
import { bookProgress } from "../lib/progress";
import type { Book, BookGroup } from "../types";
import type { AppApi } from "../state/useAppState";

const GROUPS = [...new Set(BOOKS.map((b) => b.group))] as BookGroup[];

function BookCard({ book, app }: { book: Book; app: AppApi }) {
  const p = bookProgress(app.state.completed, book);
  const keys = Array.from({ length: book.chapters }, (_, i) => chapterKey(book.id, i + 1));
  return (
    <details className="card book">
      <summary>
        <span className="book-name">{book.name}</span>
        {p.complete
          ? <span className="chip chip--gold"><Icon name="check" size={14} />Complete</span>
          : <span className="muted small">{p.done} of {book.chapters}</span>}
        <ProgressBar value={p.done / p.total} label={`${book.name} progress`} valueText={`${p.done} of ${book.chapters} chapters read`} height={0.5} />
      </summary>
      <div className="stack" style={{ ["--gap" as string]: "0.9rem", marginTop: "1rem" }}>
        <div className="chapter-grid">
          {keys.map((key, i) => {
            const read = !!app.state.completed[key];
            return (
              <button
                key={key}
                type="button"
                className={`chapter-btn ${read ? "is-read" : ""}`}
                aria-pressed={read}
                aria-label={`${book.name} ${i + 1}`}
                onClick={() => app.toggleChapter(key, !read)}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
        <div className="row">
          <Button variant="ghost" icon="check" disabled={p.complete} onClick={() => app.setChapters(keys, true)}>Mark all read</Button>
          <Button variant="ghost" icon="undo" disabled={p.done === 0} onClick={() => app.setChapters(keys, false)}>Mark all unread</Button>
        </div>
      </div>
    </details>
  );
}

export function TestamentPage({ app }: { app: AppApi }) {
  return (
    <div className="page">
      <header className="page-head">
        <h1>New Testament</h1>
        <p className="muted">All 27 books in reading order. Open a book to check off chapters.</p>
      </header>
      {GROUPS.map((g) => (
        <section key={g} className="stack" aria-labelledby={`g-${g}`}>
          <h2 id={`g-${g}`}>{g}</h2>
          <div className="grid-auto">
            {BOOKS.filter((b) => b.group === g).map((b) => <BookCard key={b.id} book={b} app={app} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
