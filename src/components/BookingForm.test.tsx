// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import BookingForm from "./BookingForm";
import { emptyBookingDraft, encodeBookingDraft } from "@/lib/bookingDraft";

beforeEach(() => {
  sessionStorage.clear();
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue({
        ok: true,
        json: async () => ({ taken: [], blocked: false }),
      }),
  );
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function saved(parentName: string, contact: string) {
  return encodeBookingDraft({
    step: 3,
    values: {
      ...emptyBookingDraft(parentName, contact).values,
      date: "2099-12-01",
      time: "12:00",
      eventType: "birthday",
      location: "Test park",
    },
  });
}
it("keeps guest and signed-in drafts separate and prefills the account details", async () => {
  sessionStorage.setItem(
    "partiers-booking-draft:v1:guest",
    saved("Guest family", "guest@example.invalid"),
  );
  sessionStorage.setItem(
    "partiers-booking-draft:v1:account@example.invalid",
    saved("Account family", "account@example.invalid"),
  );
  const { rerender } = render(<BookingForm />);
  expect(
    (await screen.findByLabelText("Your name")) as HTMLInputElement,
  ).toHaveProperty("value", "Guest family");
  rerender(
    <BookingForm
      loggedIn
      defaultParentName="Account family"
      defaultContact="account@example.invalid"
    />,
  );
  expect(
    (await screen.findByLabelText("Your name")) as HTMLInputElement,
  ).toHaveProperty("value", "Account family");
  expect(screen.getByLabelText("Email address")).toHaveProperty(
    "value",
    "account@example.invalid",
  );
});
it("still allows booking when browser storage is unavailable", async () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("disabled");
  });
  render(<BookingForm />);
  expect(await screen.findByText(/couldn't save your progress/)).toBeDefined();
  expect(
    screen.getByRole("button", { name: "Next" }),
  ).toHaveProperty("disabled", false);
});
it("recovers from damaged draft storage without a blank page", async () => {
  sessionStorage.setItem("partiers-booking-draft:v1:guest", "damaged-json");
  render(<BookingForm />);
  expect(
    await screen.findByRole("heading", { name: "Pick a day" }),
  ).toBeDefined();
});

function draftAt(step: number, values: Partial<ReturnType<typeof emptyBookingDraft>["values"]> = {}) {
  sessionStorage.setItem(
    "partiers-booking-draft:v1:guest",
    encodeBookingDraft({
      step,
      values: {
        ...emptyBookingDraft().values,
        date: "2099-12-01",
        time: "14:00",
        eventType: "birthday",
        location: "Test park",
        parentName: "Sam",
        contact: "604 555 0101",
        childName: "Alex",
        childAge: "6",
        numberOfChildren: "8",
        ...values,
      },
    }),
  );
}

it("offers big start-time buttons in morning, afternoon and evening groups, within business hours", async () => {
  draftAt(1, { time: "" });
  render(<BookingForm />);
  expect(await screen.findByRole("group", { name: "Morning" })).toBeDefined();
  expect(screen.getByRole("group", { name: "Afternoon" })).toBeDefined();
  const evening = screen.getByRole("group", { name: "Evening" });
  expect(within(evening).getByRole("radio", { name: /^6:00 PM/ })).toBeDefined();
  expect(screen.queryByRole("radio", { name: /^7:00 PM/ })).toBeNull();
  expect(screen.queryByText(/Checking/)).toBeNull();
});

it("shows only a loading message while it checks which times are free", async () => {
  vi.stubGlobal("fetch", vi.fn().mockReturnValue(new Promise(() => {})));
  draftAt(1, { time: "" });
  render(<BookingForm />);
  expect(await screen.findByText(/Checking which times are free/)).toBeDefined();
  expect(screen.queryByRole("radio", { name: /9:00 AM/ })).toBeNull();
});

it("shows a plain summary of what's chosen so far", async () => {
  draftAt(2);
  render(<BookingForm />);
  expect(await screen.findByText(/Tuesday, December 1 · 2:00 – 4:00 PM/)).toBeDefined();
});

it("puts the error next to the field that needs fixing and moves focus there", async () => {
  draftAt(3, { contact: "" });
  const user = userEvent.setup();
  render(<BookingForm />);
  await user.click(await screen.findByRole("button", { name: "Next" }));
  const phone = screen.getByLabelText("Phone number");
  expect(phone.getAttribute("aria-invalid")).toBe("true");
  expect(document.getElementById(phone.getAttribute("aria-describedby")!.split(" ").at(-1)!)?.textContent).toMatch(/phone number or email/);
  expect(document.activeElement).toBe(phone);
});

it("switches to the right phone keyboard or email keyboard", async () => {
  draftAt(3, { contact: "" });
  const user = userEvent.setup();
  render(<BookingForm />);
  const phone = await screen.findByLabelText("Phone number");
  expect(phone.getAttribute("type")).toBe("tel");
  expect(phone.getAttribute("autocomplete")).toBe("tel");
  await user.click(screen.getByRole("radio", { name: "Email" }));
  const email = screen.getByLabelText("Email address");
  expect(email.getAttribute("type")).toBe("email");
  expect(email.getAttribute("autocomplete")).toBe("email");
});

it("reads like a receipt on the last step, with an Edit button beside each part", async () => {
  draftAt(4);
  render(<BookingForm />);
  expect(await screen.findByRole("button", { name: "Edit date" })).toBeDefined();
  expect(screen.getByRole("button", { name: "Edit time" })).toBeDefined();
  expect(screen.getByRole("button", { name: "Edit party details" })).toBeDefined();
  expect(screen.getByRole("button", { name: "Edit your details" })).toBeDefined();
});

it("asks before clearing a draft", async () => {
  draftAt(2);
  const user = userEvent.setup();
  render(<BookingForm />);
  await user.click(await screen.findByRole("button", { name: "Start over" }));
  expect(screen.getByText(/Clear everything you.ve entered/)).toBeDefined();
  await user.click(screen.getByRole("button", { name: "No, keep it" }));
  expect(screen.getByDisplayValue("Test park")).toBeDefined();
});

it("says the day is unavailable, not 'pick a time', when the chosen day gets blocked", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ taken: [], blocked: true }) }));
  draftAt(1, { time: "" });
  const user = userEvent.setup();
  render(<BookingForm />);
  await screen.findByRole("button", { name: "Pick another day" });
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getAllByText(/not available that day/).length).toBeGreaterThan(1);
  expect(screen.queryByText("Please pick a start time.")).toBeNull();
});
