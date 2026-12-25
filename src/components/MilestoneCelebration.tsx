import { Button } from "./Button";
import { Icon } from "./Icon";
import { Modal } from "./Modal";

const COPY: Record<number, { title: string; body: string }> = {
  10: { title: "10% done", body: "You're officially underway. The hardest part of any habit is starting." },
  25: { title: "A quarter of the way", body: "One in four chapters read. The rhythm you've built is working." },
  50: { title: "Halfway there", body: "Take a look back at how far you've come. The second half is yours too." },
  75: { title: "Three quarters done", body: "The finish line is in sight, and you got here one chapter at a time." },
  100: { title: "You read it all", body: "Every book of the New Testament, finished. That's a real accomplishment." },
};

const COLORS = ["#d9a441", "#8fae96", "#1f4d3a", "#f4e2b0", "#2a6a50"];

/** Shown only when a milestone is crossed. Confetti is CSS-only and switches off for reduced motion. */
export function MilestoneCelebration({ milestone, onClose }: { milestone: number | null; onClose: () => void }) {
  const copy = milestone ? COPY[milestone] : null;
  return (
    <Modal open={!!copy} onClose={onClose} labelledBy="milestone-title" className="modal--party">
      {copy && (
        <>
          <div className="confetti" aria-hidden="true">
            {Array.from({ length: 14 }, (_, i) => (
              <i key={i} style={{ ["--i" as string]: i, ["--c" as string]: COLORS[i % COLORS.length] }} />
            ))}
          </div>
          <div className="stack" style={{ ["--gap" as string]: "1rem", alignItems: "center", position: "relative" }}>
            <span className="empty-art" style={{ width: "5.5rem", height: "5.5rem" }}><Icon name="sparkle" size={40} /></span>
            <h2 id="milestone-title">{copy.title}</h2>
            <p className="muted">{copy.body}</p>
            <Button variant="primary" onClick={onClose} autoFocus>Keep going</Button>
          </div>
        </>
      )}
    </Modal>
  );
}
