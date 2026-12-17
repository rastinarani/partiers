import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BookingConfirmation from "./BookingConfirmation";

const summary = {
  parentName: "Sam",
  contact: "604 555 0101",
  childName: "Alex",
  childAge: 6,
  numberOfChildren: 8,
  date: "2099-12-01",
  time: "14:00",
  durationMinutes: 120,
  eventType: "birthday" as const,
  location: "Test park",
  activities: [],
  notes: "",
  referenceCode: "PT-4F2K",
};

describe("booking confirmation", () => {
  const html = renderToStaticMarkup(<BookingConfirmation summary={summary} loggedIn={false} onReset={() => {}} />);

  it("thanks the family warmly and shows the reference", () => {
    expect(html).toContain("Thank you, Sam");
    expect(html).toContain("PT-4F2K");
  });

  it("says plainly what happens next and how we'll get in touch", () => {
    expect(html).toContain("What happens next");
    expect(html).toContain("604 555 0101");
    expect(html).toMatch(/nothing is booked until/i);
    expect(html).toContain("within a day");
  });

  it("offers to add the request to a calendar", () => {
    expect(html).toContain("Add it to your calendar");
    expect(html).toContain("calendar.google.com");
  });
});
