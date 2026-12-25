import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { App } from "../App";
import { ALL_CHAPTERS, chapterKeyOf } from "../data/books";
import { appReducer, createInitialState } from "../state/appState";
import { STORAGE_KEY, saveState } from "../state/storage";

const saved = () => JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
const goTo = async (hash: string) => {
  window.location.hash = hash;
  await waitFor(() => expect(window.location.hash).toBe(`#${hash}`));
};
const seed = (n: number) =>
  saveState(appReducer(createInitialState(), {
    type: "SET_CHAPTERS", keys: ALL_CHAPTERS.slice(0, n).map(chapterKeyOf), read: true, now: new Date().toISOString(),
  }));

describe("Daily Bread app", () => {
  it("shows a friendly empty state before the user starts", async () => {
    render(<App />);
    expect(await screen.findByText("Your story starts here")).toBeTruthy();
  });

  it("marks a reading as read, then keeps it after a refresh", async () => {
    const user = userEvent.setup();
    const first = render(<App />);
    await user.click(await screen.findByRole("button", { name: /start with matthew 1–2/i }));
    await user.click(screen.getByRole("button", { name: /mark as read/i }));

    await screen.findByText(/1 day in a row/i);
    expect(Object.keys(saved().completed)).toEqual(["matthew:1", "matthew:2"]);

    first.unmount(); // simulate closing and reopening the tab
    render(<App />);
    expect(await screen.findByText(/Day 2 of 90/)).toBeTruthy();
  });

  it("lets a single chapter be marked read and unread", async () => {
    const user = userEvent.setup();
    seed(1);
    render(<App />);
    const chapter = await screen.findByRole("button", { name: /matthew 1, read/i });
    expect(chapter.getAttribute("aria-pressed")).toBe("true");
    await user.click(chapter);
    await waitFor(() => expect(Object.keys(saved().completed)).toHaveLength(0));
  });

  it("updates progress from the New Testament page", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("Your story starts here");
    await goTo("testament");
    const philemon = await screen.findByRole("button", { name: "Philemon 1", hidden: true });
    await user.click(philemon);
    await waitFor(() => expect(Object.keys(saved().completed)).toEqual(["philemon:1"]));
  });

  it("resets only after confirmation", async () => {
    const user = userEvent.setup();
    seed(5);
    render(<App />);
    await screen.findByText(/Day \d+ of 90/);
    await goTo("settings");

    await user.click(await screen.findByRole("button", { name: "Reset progress" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: /keep my progress/i }));
    expect(Object.keys(saved().completed)).toHaveLength(5);

    await user.click(screen.getByRole("button", { name: "Reset progress" }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: /yes, reset everything/i }));
    await waitFor(() => expect(Object.keys(saved().completed)).toHaveLength(0));
    expect(await screen.findByText("Your story starts here")).toBeTruthy();
  });

  it("bookmarks today's passage and opens the saved passage page", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole("button", { name: /start with matthew 1–2/i }));
    await user.click(await screen.findByRole("button", { name: "Bookmark Matthew 1" }));

    await goTo("bookmarks");
    expect(await screen.findByText("Matthew 1")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Remove bookmark for Matthew 1" }));
    expect(await screen.findByText("No passages saved yet")).toBeTruthy();
  });

  it("recovers from corrupted saved data", async () => {
    window.localStorage.setItem(STORAGE_KEY, "{not json");
    render(<App />);
    expect(await screen.findByText("Your story starts here")).toBeTruthy();
  });
});
