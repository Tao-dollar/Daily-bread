interface Props {
  /** 0 to 1 */
  value: number;
  label: string;
  valueText?: string;
  tone?: "green" | "gold";
  /** Bar height in rem. */
  height?: number;
}

export function ProgressBar({ value, label, valueText, tone = "green", height = 0.7 }: Props) {
  const v = Math.min(Math.max(value, 0), 1);
  return (
    <div
      className={`bar ${tone === "gold" ? "bar--gold" : ""} ${v === 1 ? "bar--done" : ""}`}
      style={{ ["--bar-h" as string]: `${height}rem` }}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
      aria-valuetext={valueText}
    >
      <div className="bar-fill" style={{ width: `${v * 100}%` }} />
    </div>
  );
}
