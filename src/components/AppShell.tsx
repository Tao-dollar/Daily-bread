import { useEffect, useRef, useState, type ReactNode } from "react";
import { ROUTES, type Route } from "../lib/useHashRoute";
import { Icon } from "./Icon";

interface Props {
  route: Route;
  /** Current streak in days; the chip is hidden at 0 so nobody is greeted by a zero. */
  streak: number;
  saveFailed: boolean;
  children: ReactNode;
}

export function AppShell({ route, streak, saveFailed, children }: Props) {
  const mainRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const first = useRef(true);
  const [menuOpen, setMenuOpen] = useState(false);

  // After navigating, move focus to the page so keyboard and screen-reader users start at the top.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    mainRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [route]);

  useEffect(() => {
    setMenuOpen(false);
  }, [route]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("pointerdown", closeOnOutsideClick);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("pointerdown", closeOnOutsideClick);
    };
  }, [menuOpen]);

  return (
    <div className="shell">
      <a className="skip-link" href="#main-content" onClick={(e) => { e.preventDefault(); mainRef.current?.focus(); }}>
        Skip to content
      </a>

      <header className="menu-bar" ref={menuRef}>
        <a className="brand" href="#today" aria-label="Daily Bread, go to Today">
          <span className="brand-mark"><Icon name="sprout" size={20} /></span>
          Daily Bread
        </a>

        {streak > 0 && (
          <span className="chip chip--gold">
            <Icon name="flame" size={18} />
            {streak}-day streak
          </span>
        )}

        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="main-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Icon name={menuOpen ? "close" : "menu"} />
          <span>Menu</span>
        </button>

        <nav id="main-menu" className={`nav ${menuOpen ? "is-open" : ""}`} aria-label="Main">
          {ROUTES.map((r) => (
            <a key={r.id} className="nav-link" href={`#${r.id}`} aria-current={r.id === route ? "page" : undefined}>
              <Icon name={r.icon} />
              {r.label}
            </a>
          ))}
        </nav>
      </header>

      <main id="main-content" className="content" ref={mainRef} tabIndex={-1}>
        {saveFailed && (
          <p className="notice" role="status">
            We couldn't save your progress in this browser. Private browsing can cause this, so your progress may be lost when you close the tab.
          </p>
        )}
        <div key={route}>{children}</div>
      </main>
    </div>
  );
}
