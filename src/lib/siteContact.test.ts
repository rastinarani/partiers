import { describe, expect, it } from "vitest";
import { contactLinks, REPLY_TIME, SITE_EMAIL } from "./siteContact";

describe("site contact details", () => {
  it("uses the owner's corrected email address", () => {
    expect(SITE_EMAIL).toBe("nikkitheawesome@gmail.com");
  });

  it("offers email only while there is no phone number", () => {
    expect(contactLinks(null)).toEqual([
      { kind: "email", label: "nikkitheawesome@gmail.com", href: "mailto:nikkitheawesome@gmail.com" },
    ]);
  });

  it("puts a click-to-call link first once a phone number is set", () => {
    expect(contactLinks("604-555-0101")[0]).toEqual({ kind: "phone", label: "604-555-0101", href: "tel:6045550101" });
  });
});

describe("live contact details", () => {
  it("offer a click-to-call link for 778 580 8235 first, then email", () => {
    expect(contactLinks().map((link) => link.href)).toEqual([
      "tel:7785808235",
      "mailto:nikkitheawesome@gmail.com",
    ]);
  });

  it("promise a reply within about a day", () => {
    expect(REPLY_TIME).toBe("within a day");
  });
});
