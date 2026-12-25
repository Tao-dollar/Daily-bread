import { useMemo, useState } from "react";
import { EmptyState } from "../components/EmptyState";
import { Icon } from "../components/Icon";
import { ALL_CHAPTERS, chapterKeyOf } from "../data/books";
import type { AppApi } from "../state/useAppState";

export function SearchPage({ app }: { app: AppApi }) {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (!normalized) return [];
    const data: { id: string; title: string; detail: string; type: string }[] = [];
    app.state.reflections.forEach((r) => {
      if (`${r.passage} ${r.stoodOut} ${r.learning} ${r.liveOut}`.toLowerCase().includes(normalized))
        data.push({ id: r.id, title: r.passage, detail: r.stoodOut || r.learning || r.liveOut || "Reflection", type: "Reflection" });
    });
    app.state.bookmarks.forEach((b) => {
      if (`${b.passage} ${b.note}`.toLowerCase().includes(normalized))
        data.push({ id: b.id, title: b.passage, detail: b.note || "Saved bookmark", type: "Bookmark" });
    });
    app.state.prayers.forEach((p) => {
      if (p.text.toLowerCase().includes(normalized))
        data.push({ id: p.id, title: p.answeredAt ? "Answered prayer" : "Prayer request", detail: p.text, type: "Prayer" });
    });
    ALL_CHAPTERS.forEach((chapter) => {
      const label = `${chapter.bookName} ${chapter.chapter}`;
      if (label.toLowerCase().includes(normalized))
        data.push({ id: chapterKeyOf(chapter), title: label, detail: app.state.completed[chapterKeyOf(chapter)] ? "Marked read" : "Not read", type: "Chapter" });
    });
    return data.slice(0, 100);
  }, [normalized, app.state]);

  return (
    <div className="page">
      <header className="page-head">
        <h1>Search</h1>
        <p className="muted">Find chapters, reflections, bookmarks, and prayers.</p>
      </header>
      <label className="search-box">
        <Icon name="search" size={20} />
        <input
          className="field"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search your Daily Bread..."
          aria-label="Search Daily Bread"
        />
      </label>

      {!normalized ? (
        <EmptyState icon="search" title="What are you looking for?">Try a book name, chapter, or a word from a reflection or prayer.</EmptyState>
      ) : results.length === 0 ? (
        <EmptyState icon="search" title="No matches">Nothing matched "{query.trim()}".</EmptyState>
      ) : (
        <section className="card" aria-label="Search results">
          <ul className="list">
            {results.map((result) => (
              <li key={`${result.type}-${result.id}`} className="list-row">
                <span className="chip">{result.type}</span>
                <span className="list-main">{result.title}<span className="muted small" style={{ display: "block" }}>{result.detail}</span></span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
