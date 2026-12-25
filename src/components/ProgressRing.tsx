import type { ReactNode } from "react";

interface Props {
  /** 0 to 1 */
  value: number;
  size?: number;
  stroke?: number;
  /** Screen-reader name, e.g. "Today's reading". */
  label: string;
  /** Spoken value, e.g. "2 of 3 chapters". Defaults to a percentage. */
  valueText?: string;
  tone?: "green" | "gold";
  children?: ReactNode;
}

export function ProgressRing({ value, size = 120, stroke = 11, label, valueText, tone = "green", children }: Props) {
  const v = Math.min(Math.max(value, 0), 1);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;

  return (
    <div
      className={`ring ${tone === "gold" ? "ring--gold" : ""}`}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
      aria-valuetext={valueText}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="ring-track" cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} />
        <circle
          className="ring-fill"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v)}
        />
      </svg>
      <div className="ring-center" aria-hidden="true">{children}</div>
    </div>
  );
}
