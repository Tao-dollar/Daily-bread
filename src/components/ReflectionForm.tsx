import { useState } from "react";
import { Button } from "./Button";

export interface ReflectionValues { stoodOut: string; learning: string; liveOut: string }
const EMPTY: ReflectionValues = { stoodOut: "", learning: "", liveOut: "" };

const PROMPTS: { key: keyof ReflectionValues; label: string }[] = [
  { key: "stoodOut", label: "What stood out to you?" },
  { key: "learning", label: "What are you learning?" },
  { key: "liveOut", label: "How can you live this out today?" },
];

/** Optional, collapsed by default so it never feels like homework. */
export function ReflectionForm({ passage, onSave }: { passage: string; onSave: (v: ReflectionValues) => void }) {
  const [values, setValues] = useState<ReflectionValues>(EMPTY);
  const [saved, setSaved] = useState(false);
  const hasText = Object.values(values).some((v) => v.trim());

  return (
    <details className="card reflect">
      <summary>Reflect on {passage} <span className="muted small">(optional)</span></summary>
      <div className="stack" style={{ ["--gap" as string]: "1rem", marginTop: "1rem" }}>
        {PROMPTS.map((p) => (
          <label key={p.key} className="stack" style={{ ["--gap" as string]: "0.35rem" }}>
            <span className="label">{p.label}</span>
            <textarea
              className="field"
              rows={3}
              maxLength={2000}
              value={values[p.key]}
              onChange={(e) => { setSaved(false); setValues({ ...values, [p.key]: e.target.value }); }}
            />
          </label>
        ))}
        <div className="row">
          <Button
            variant="primary"
            disabled={!hasText}
            onClick={() => { onSave(values); setValues(EMPTY); setSaved(true); }}
          >
            Save reflection
          </Button>
          <span role="status" className="muted small">{saved ? "Saved to Reflections." : ""}</span>
        </div>
      </div>
    </details>
  );
}
