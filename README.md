# Daily Bread

A friendly web app that helps youths read the whole New Testament, one small step at a time.
It tracks all 27 books and 260 chapters, offers reading plans (30, 90, 180 days or flexible),
keeps a gentle streak, and saves everything in the browser. No account, no server.

Built with **React 18 + TypeScript (strict) + Vite**.

## Quick start

Requires Node.js 18 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check, then build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | TypeScript only |
| `npm test` | Run the automated tests once |
| `npm run test:watch` | Re-run tests as you edit |

To publish, upload the `dist/` folder to any static host after `npm run build`.

## Deploy in one click

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/Tao-dollar/Daily-bread)

The repository also includes GitHub Pages and Vercel configuration:

- **GitHub Pages:** merge to `main`; `.github/workflows/deploy.yml` builds and publishes `dist/` automatically.
- **Vercel:** import the repository or use `vercel.json`; the build command is `npm run build`.
- **Netlify:** the included `netlify.toml` uses `npm run build` and publishes `dist/`.

## Using the app

- **Today**: your reading for the day. Press **Mark as read**, step through readings with the arrows,
  tick individual chapters, or open a chapter online (BibleGateway, new tab). Reflection prompts are optional.
- **My Progress**: overall percent, chapters read, streak, last chapter read, milestones and progress by section.
- **New Testament**: all 27 books. Open a book to toggle chapters, or mark the whole book.
- **Reflections**: notes you saved from the Today page.
- **Settings**: choose a pace (30, 90, 180 days or Flexible) and **Reset progress** (asks to confirm).

How it behaves:

- "Today" is the first reading that still has unread chapters, so missed days never pile up and nobody is shamed.
- A streak counts days with at least one chapter read. If you haven't read yet today, yesterday's streak stays visible until today ends.
- Celebrations appear only at 10%, 25%, 50%, 75% and 100%, and each fires once.
- Switching pace never changes chapters you've already read.

## Where things live

```
src/
  data/books.ts        27 books, chapter counts, Bible links
  lib/                 dates, streak, progress and milestones, reading plans
  state/               reducer, localStorage load/save, selectors, useAppState hook
  components/          shell, rings and bars, dialogs, icons, shared UI
  pages/               Today, Progress, Testament, Reflections, Settings
  styles/              design tokens and global CSS
  __tests__/           logic and app tests
```

Progress is stored under the localStorage key `daily-bread:v1`. Saved data is validated on load,
so damaged or hand-edited data is ignored instead of breaking the app.

## Accessibility

Keyboard-friendly navigation with a skip link, visible focus rings, native dialogs (focus trap, Esc to close),
labelled progress indicators, toggle buttons with `aria-pressed`, 44px+ touch targets, and no motion when the
system asks for reduced motion.

## Test plan

Run `npm test` for the automated checks. The manual steps cover what needs real eyes and a real device.

| Area | Automated | Manual steps |
| --- | --- | --- |
| **Chapter completion** | Marking a reading, a single chapter and a book's chapters saves the right keys; percent floors correctly; milestones fire once | On Today press **Mark as read**: ring fills, "Next reading" appears. Press **Mark as unread**: it reverts. On New Testament open Philemon, tap chapter 1, and its card shows **Complete** |
| **Refresh persistence** | Marks progress, unmounts, remounts: progress and the next day are kept; corrupted storage recovers | Mark two readings, refresh the page, close and reopen the tab: percent, streak and reflections are unchanged |
| **Reset behavior** | Cancel keeps everything; confirm clears progress and returns to the welcome screen | Settings, **Reset progress**, press Esc or **Keep my progress**: nothing changes. Repeat and confirm: empty state returns and reflections are gone |
| **Streak calculation** | Consecutive days, grace until today ends, break after a missed day, best streak, month/year/daylight-saving edges, un-reading removes the day | Mark a chapter: "1 day in a row". To simulate other days, set your device date forward one day, mark again (2 days), then skip a day (streak resets, the best streak is kept) |
| **Mobile responsiveness** | Not automated | In browser dev tools use a 360px phone, a 768px tablet and a laptop width: the tab bar sits at the bottom on phones and the sidebar appears on wide screens; nothing scrolls sideways; chapter grids wrap; dialogs fit; text stays readable at 200% zoom |
| **Accessibility spot check** | Not automated | Tab through every page with the keyboard only; focus is always visible; screen reader announces the ring and bars with values |
