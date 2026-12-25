export function LoadingScreen() {
  return (
    <div className="content" role="status" aria-live="polite">
      <span className="visually-hidden">Loading your reading progress</span>
      <div className="stack" style={{ ["--gap" as string]: "1.25rem" }} aria-hidden="true">
        <div className="skeleton" style={{ height: "2.5rem", width: "55%" }} />
        <div className="skeleton" style={{ height: "14rem" }} />
        <div className="skeleton" style={{ height: "6rem" }} />
      </div>
    </div>
  );
}
