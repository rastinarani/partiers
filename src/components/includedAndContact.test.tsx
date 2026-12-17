// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { HomeFaq, HomeIncluded } from "./HomeSections";
import BookThisButton from "./BookThisButton";
import ContactInstead from "./ContactInstead";
import { CHOOSE_EVENT } from "./BookingForm";

afterEach(cleanup);

it("compares the three party types, each with a Book this button and no made-up prices", () => {
  const html = renderToStaticMarkup(<HomeIncluded />);
  for (const type of ["birthday", "playdate", "family"]) expect(html).toContain(`href="/?event=${type}#booking"`);
  expect(new Set(html.match(/href="\/\?event=\w+#booking"/g))).toHaveProperty("size", 3);
  expect(html).not.toMatch(/\$\d/);
});

it("Book this chooses the event type in the form and goes to it", async () => {
  const chosen = vi.fn();
  window.addEventListener(CHOOSE_EVENT, (event) => chosen((event as CustomEvent).detail));
  Element.prototype.scrollIntoView = vi.fn();
  document.body.insertAdjacentHTML("beforeend", '<section id="booking"></section>');
  render(<BookThisButton eventType="playdate" label="Playdates" />);
  await userEvent.setup().click(screen.getByRole("link", { name: "Book this: Playdates" }));
  expect(chosen).toHaveBeenCalledWith("playdate");
});

it("offers email to people who'd rather not fill in a form", () => {
  render(<ContactInstead />);
  expect(screen.getByRole("link", { name: /nikkitheawesome@gmail.com/ }).getAttribute("href")).toBe("mailto:nikkitheawesome@gmail.com");
});

it("FAQ has big tap rows and mentions emailing instead", () => {
  const html = renderToStaticMarkup(<HomeFaq />);
  expect(html).toContain("min-h-16");
  expect(html).toContain("nikkitheawesome@gmail.com");
});
