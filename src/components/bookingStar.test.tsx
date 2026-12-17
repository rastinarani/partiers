import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import HomeHero from "./HomeHero";
import { stickyBarAllowed } from "./StickyBookBar";
import { buttonClasses } from "./ui";

describe("home hero", () => {
  it("labels the sample booking card as an example, not a real confirmed party", () => {
    const html = renderToStaticMarkup(<HomeHero />);
    expect(html).toContain("Example party");
    expect(html).not.toContain("Confirmed");
  });

  it("leads with one Book a party button that jumps to the form", () => {
    const html = renderToStaticMarkup(<HomeHero />);
    expect(html).toMatch(/<a[^>]*href="#booking"[^>]*>Book a party<\/a>/);
  });
});

describe("sticky book bar", () => {
  it("shows on public pages", () => {
    expect(stickyBarAllowed("/")).toBe(true);
    expect(stickyBarAllowed("/reviews")).toBe(true);
    expect(stickyBarAllowed("/account")).toBe(true);
  });

  it("stays out of the admin area and the login and signup forms", () => {
    expect(stickyBarAllowed("/admin")).toBe(false);
    expect(stickyBarAllowed("/admin/bookings/abc")).toBe(false);
    expect(stickyBarAllowed("/login")).toBe(false);
    expect(stickyBarAllowed("/signup")).toBe(false);
  });
});

describe("button styles", () => {
  it("offers a dark ink button so only booking uses the bright fill", () => {
    const ink = buttonClasses({ variant: "ink" });
    expect(ink).toContain("bg-foreground");
    expect(ink).not.toContain("bg-primary");
  });
});
