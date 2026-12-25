import { EmptyState } from "../components/EmptyState";
import { Icon } from "../components/Icon";
import type { AppApi } from "../state/useAppState";

export function BookmarksPage({ app }: { app: AppApi }) {
  if (app.state.bookmarks.length === 0) {
    return (
      <div className="page">
        <header className="page-head"><h1>Bookmarks</h1></header>
        <EmptyState icon="bookmark" title="No passages saved yet">
          Bookmark chapters from Today's reading to find them here.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1>Bookmarks</h1>
        <p className="muted">{app.state.bookmarks.length} saved passages</p>
      </header>
      <section className="card">
        <ul className="list">
          {app.state.bookmarks.map((bookmark) => (
            <li key={bookmark.id} className="list-row">
              <span className="check is-read" aria-hidden="true"><Icon name="bookmark" size={18} /></span>
              <span className="list-main">
                {bookmark.passage}
                {bookmark.note && <span className="muted small" style={{ display: "block" }}>{bookmark.note}</span>}
              </span>
              <button className="icon-btn" type="button" aria-label={`Remove bookmark for ${bookmark.passage}`} onClick={() => app.deleteBookmark(bookmark.id)}>
                <Icon name="trash" size={18} />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
