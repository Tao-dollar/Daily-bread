import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";

// jsdom doesn't implement <dialog> methods, so mimic the browser's open/close behaviour.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.setAttribute("open", ""); };
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.removeAttribute("open"); };

window.scrollTo = () => {}; // jsdom has no layout, so scrolling is a no-op

beforeEach(() => {
  window.localStorage.clear();
  window.location.hash = "";
});
afterEach(cleanup);
