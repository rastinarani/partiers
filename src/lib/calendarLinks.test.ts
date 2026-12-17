import { describe, expect, it } from "vitest";
import { calendarStamps, countdownLabel, daysUntil, googleCalendarUrl, icsContent } from "./calendarLinks";

const booking = {
  _id: "abc123",
  date: "2026-12-19",
  time: "14:00",
  durationMinutes: 120,
  childName: "Maya",
  eventType: "birthday" as const,
  location: "Kitsilano, Vancouver",
  activities: ["games" as const, "crafts" as const],
  referenceCode: "PT-4F2K",
};

describe("calendar links", () => {
  it("turns a date, time and length into start and end stamps", () => {
    expect(calendarStamps("2026-12-19", "14:00", 120)).toEqual(["20261219T140000", "20261219T160000"]);
    expect(calendarStamps("2026-12-19", "09:30", 90)).toEqual(["20261219T093000", "20261219T110000"]);
  });

  it("rolls a party ending at midnight into the next day", () => {
    expect(calendarStamps("2026-12-31", "22:00", 120)).toEqual(["20261231T220000", "20270101T000000"]);
  });

  it("builds a Google Calendar link in the service time zone", () => {
    const url = new URL(googleCalendarUrl(booking));
    expect(url.hostname).toBe("calendar.google.com");
    expect(url.searchParams.get("dates")).toBe("20261219T140000/20261219T160000");
    expect(url.searchParams.get("ctz")).toBe("America/Vancouver");
    expect(url.searchParams.get("text")).toBe("Birthday party for Maya with Partiers");
    expect(url.searchParams.get("location")).toBe("Kitsilano, Vancouver");
    expect(url.searchParams.get("details")).toContain("PT-4F2K");
  });

  it("produces a valid calendar file with escaped text", () => {
    const ics = icsContent({ ...booking, location: "Unit 4, Main St; back door" }, new Date("2026-12-01T10:00:00Z"));
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("DTSTART;TZID=America/Vancouver:20261219T140000");
    expect(ics).toContain("DTEND;TZID=America/Vancouver:20261219T160000");
    expect(ics).toContain("LOCATION:Unit 4\\, Main St\\; back door");
    expect(ics).toContain("DTSTAMP:20261201T100000Z");
    expect(ics).toContain("Activities: Games\\, Crafts");
  });

  it("counts down to the event in friendly words", () => {
    expect(daysUntil("2026-12-19", "2026-12-09")).toBe(10);
    expect(countdownLabel("2026-12-09", "2026-12-09")).toBe("Today!");
    expect(countdownLabel("2026-12-10", "2026-12-09")).toBe("Tomorrow");
    expect(countdownLabel("2026-12-13", "2026-12-09")).toBe("In 4 days");
    expect(countdownLabel("2026-12-19", "2026-12-09")).toBe("In 10 days");
    expect(countdownLabel("2026-12-23", "2026-12-09")).toBe("In 2 weeks");
    expect(countdownLabel("2027-02-01", "2026-12-09")).toBe("In 54 days");
  });
});

describe("calendar file for a request that isn't confirmed yet", () => {
  it("marks the event as tentative and says it is a request", () => {
    const ics = icsContent(
      { _id: "PT-4F2K", date: "2026-12-19", time: "14:00", durationMinutes: 120, childName: "Alex", eventType: "birthday", location: "", activities: [], referenceCode: "PT-4F2K" },
      new Date("2026-12-16T12:00:00Z"),
      { tentative: true },
    );
    expect(ics).toContain("STATUS:TENTATIVE");
    expect(ics).toContain("SUMMARY:Requested: Birthday party for Alex with Partiers");
  });
});
