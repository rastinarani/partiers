// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import TextSizeToggle, { TEXT_SIZE_SCRIPT } from "./TextSizeToggle";

afterEach(() => {
  cleanup();
  localStorage.clear();
  delete document.documentElement.dataset.textSize;
});

it("makes text larger, remembers it, and can switch back", async () => {
  const user = userEvent.setup();
  render(<TextSizeToggle />);
  const button = await screen.findByRole("button", { name: "Larger text" });
  expect(button.getAttribute("aria-pressed")).toBe("false");
  await user.click(button);
  expect(document.documentElement.dataset.textSize).toBe("large");
  expect(localStorage.getItem("partiers-text-size")).toBe("large");
  expect(button.getAttribute("aria-pressed")).toBe("true");
  await user.click(button);
  expect(document.documentElement.dataset.textSize).toBeUndefined();
  expect(localStorage.getItem("partiers-text-size")).toBeNull();
});

it("applies a saved choice before the page paints", () => {
  localStorage.setItem("partiers-text-size", "large");
  new Function(TEXT_SIZE_SCRIPT)();
  expect(document.documentElement.dataset.textSize).toBe("large");
});

it("starts pressed when the saved choice is already applied", async () => {
  document.documentElement.dataset.textSize = "large";
  render(<TextSizeToggle />);
  expect((await screen.findByRole("button", { name: "Larger text" })).getAttribute("aria-pressed")).toBe("true");
});
