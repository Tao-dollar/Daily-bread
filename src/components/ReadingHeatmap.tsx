import { toDateKey } from "../lib/dates";

interface Props {
  completed: Record<string, string>;
}

export function ReadingHeatmap({ completed }: Props) {
  const counts = new Map<string, number>();
  for (const at of Object.values(completed)) {
    const key = toDateKey(at);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const days: { key: string; count: number; label: string }[] = [];
  for (let offset = 83; offset >= 0; offset -= 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - offset);
    const key = toDateKey(date);
    const count = counts.get(key) ?? 0;
    days.push({
      key,
      count,
      label: `${date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}: ${count ? `${count} chapter${count === 1 ? "" : "s"} read` : "no reading"}`,
    });
  }

  return (
    <section className="card stack" aria-labelledby="heatmap-title">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h2 id="heatmap-title">Reading rhythm</h2>
        <span className="muted small">Last 12 weeks</span>
      </div>
      <div className="heatmap" aria-label="Reading activity for the last twelve weeks">
        {days.map((day) => (
          <span
            key={day.key}
            className={`heatmap-day ${day.count > 0 ? "has-reading" : ""} ${day.count >= 5 ? "is-heavy" : day.count >= 2 ? "is-medium" : ""}`}
            title={day.label}
            aria-label={day.label}
          />
        ))}
      </div>
      <ul className="visually-hidden" aria-label="Reading activity details">
        {days.map((day) => <li key={day.key}>{day.label}</li>)}
      </ul>
      <div className="heatmap-legend muted small"><span>Less</span><span className="heatmap-sample" /><span className="heatmap-sample is-medium" /><span className="heatmap-sample is-heavy" /><span>More</span></div>
    </section>
  );
}
