import { expect, it } from "vitest";
import { contactHref } from "./contactLink";

it("links emails and phone numbers, and leaves anything else as text", () => {
  expect(contactHref("jamie@example.com")).toBe("mailto:jamie@example.com");
  expect(contactHref(" (604) 555-0199 ")).toBe("tel:6045550199");
  expect(contactHref("+1 604 555 0199")).toBe("tel:+16045550199");
  expect(contactHref("call my mom")).toBeNull();
  expect(contactHref("123")).toBeNull();
  expect(contactHref("javascript:alert(1)")).toBeNull();
});
