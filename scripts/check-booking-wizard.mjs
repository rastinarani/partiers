import assert from "node:assert/strict";
import { chromium } from "playwright";
import { expect } from "@playwright/test";
import { MongoClient, ObjectId } from "mongodb";

const uri = process.env.MONGODB_URI;
const baseURL = process.env.PARTIERS_TEST_URL ?? "http://localhost:3000";
if (
  !uri ||
  !/^partiers_test_[a-f0-9]+$/.test(process.env.MONGODB_DB ?? "") ||
  !["localhost", "127.0.0.1"].includes(new URL(uri).hostname) ||
  !["localhost", "127.0.0.1"].includes(new URL(baseURL).hostname)
)
  throw new Error("Run with npm run test:isolated -- booking (temporary local database required).");
const client = new MongoClient(uri, { serverSelectionTimeoutMS: 3000 });
const fixtureId = new ObjectId();
const contact = `wizard-${fixtureId}@example.invalid`;
const day = new Date();
day.setDate(1);
day.setMonth(day.getMonth() + 1);
const date = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-01`;
let browser;
try {
  const db = client.db(process.env.MONGODB_DB || "partiers");
  await db.collection("bookings").insertOne({
    _id: fixtureId,
    date,
    time: "10:00",
    durationMinutes: 120,
    status: "confirmed",
    parentName: "Temporary availability fixture",
    contact,
  });
  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 360, height: 800 },
    timezoneId: "America/Vancouver",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(baseURL);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.locator("form")).toContainText(
    "pick a day on the calendar",
  );
  await page.getByRole("button", { name: "Next month" }).click();
  await page
    .locator('[data-motion="entrance"].grid button:not([disabled])')
    .filter({ hasText: /^1$/ })
    .click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Pick a time", exact: true }),
  ).toBeFocused();
  await expect(page.getByRole("radio", { name: /^12:00 PM/ })).toBeEnabled();
  assert.equal(
    await page.getByRole("radio", { name: /^10:00 AM/ }).isDisabled(),
    true,
  );
  await page.locator("form").getByText("12:00 PM", { exact: true }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.locator("form")).toContainText(
    "kind of party",
  );
  await page.locator("form").getByText("Birthday party", { exact: true }).click();
  await page.getByLabel("Where is the party?").fill("Temporary test park");
  await page.locator("form").getByText("Games", { exact: true }).click();
  await page
    .getByLabel("Anything else we should know?", { exact: false })
    .fill("Test party theme");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.locator("form")).toContainText(
    "enter your name",
  );
  await page.getByLabel("Your name", { exact: true }).fill("Wizard check");
  await page.locator("form").getByText("Email", { exact: true }).click();
  await page.getByLabel("Email address").fill(contact);
  await page.getByLabel("Child’s name", { exact: true }).fill("Sample child");
  await page.getByLabel("Child’s age", { exact: true }).fill("18");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.locator("form")).toContainText(
    "0 to 17",
  );
  await page.getByLabel("Child’s age", { exact: true }).fill("0");
  await page.getByLabel("How many children in all?").fill("50");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Check and send", exact: true }),
  ).toBeVisible();
  await expect(page.locator("form")).toContainText(contact);
  await expect(page.locator("form")).toContainText("Test party theme");
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Check and send", exact: true }),
  ).toBeVisible();
  await expect(page.locator("form")).toContainText(
    "For Sample child, age 0, with 50 children in all",
  );
  await page.getByRole("button", { name: "Edit your details" }).click();
  await expect(page.getByLabel("Your name", { exact: true })).toHaveValue(
    "Wizard check",
  );
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByLabel("Where is the party?")).toHaveValue(
    "Temporary test park",
  );
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  // A failed request must keep the complete draft and allow retrying.
  await page.route("**/api/bookings", (route) =>
    route.fulfill({ status: 500, json: { error: "Temporary test failure" } }),
  );
  await page.getByRole("button", { name: "Send my request" }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText(
    "Temporary test failure",
  );
  await expect(page.locator("form")).toContainText(contact);
  await page.unroute("**/api/bookings");
  // The database accepts the request, but its response is lost. Refresh and retry.
  await page.route("**/api/bookings", async (route) => {
    const accepted = await route.fetch();
    assert.equal(accepted.status(), 201);
    await route.abort("failed");
  });
  await page.getByRole("button", { name: "Send my request" }).click();
  await expect(page.locator("form").getByRole("alert")).toBeVisible();
  await page.unroute("**/api/bookings");
  await page.reload();

  // If availability changes at send time, the form returns to Time with details intact.
  await page.route("**/api/bookings", (route) =>
    route.fulfill({
      status: 409,
      json: { error: "That time was just taken." },
    }),
  );
  await page.getByRole("button", { name: "Send my request" }).click();
  await expect(
    page.getByRole("heading", { name: "Pick a time", exact: true }),
  ).toBeVisible();
  await expect(page.locator("form").getByRole("alert")).toContainText(
    "just taken",
  );
  await page.unroute("**/api/bookings");
  await expect(page.getByRole("radio", { name: /^12:00 PM/ })).toBeEnabled();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  const responsePromise = page.waitForResponse(
    (response) =>
      response.url().endsWith("/api/bookings") &&
      response.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Send my request" }).click();
  const response = await responsePromise;
  assert.equal(response.status(), 201);
  const { id, referenceCode } = await response.json();
  assert.equal(await db.collection("bookings").countDocuments({ contact, _id: { $ne: fixtureId } }), 1, "Lost response and refresh must not duplicate the booking");
  await expect(
    page.getByRole("heading", { name: /Your request is in/ }),
  ).toBeVisible();
  await expect(page.getByText(referenceCode, { exact: true })).toBeVisible();
  await page.waitForFunction(() => {
    const canvas = document.querySelector("[data-booking-celebration]");
    if (!canvas) return false;
    return canvas
      .getContext("2d")
      .getImageData(0, 0, canvas.width, canvas.height)
      .data.some((value, index) => index % 4 === 3 && value > 0);
  });
  const stored = await db
    .collection("bookings")
    .findOne({ _id: new ObjectId(id) });
  assert.equal(stored.status, "pending");
  assert.equal(stored.date, date);
  assert.equal(stored.childAge, 0);
  assert.equal(stored.numberOfChildren, 50);
  assert.equal(stored.notes, "Test party theme");
  assert.equal(
    await page.evaluate(() =>
      sessionStorage.getItem("partiers-booking-draft:v1:guest"),
    ),
    null,
  );
  await page.getByRole("button", { name: "Send another request" }).click();
  await expect(
    page.getByRole("heading", { name: "Pick a day", exact: true }),
  ).toBeVisible();
  // Clear-draft cancellation and confirmation.
  await page.getByRole("button", { name: "Next month" }).click();
  await page
    .locator('[data-motion="entrance"].grid button:not([disabled])')
    .filter({ hasText: /^1$/ })
    .click();
  await page.getByRole("button", { name: "Start over", exact: true }).click();
  await page.getByRole("button", { name: "No, keep it" }).click();
  assert.notEqual(
    await page.evaluate(() =>
      sessionStorage.getItem("partiers-booking-draft:v1:guest"),
    ),
    null,
  );
  await page.getByRole("button", { name: "Start over", exact: true }).click();
  await page.getByRole("button", { name: "Yes, clear it" }).click();
  assert.equal(
    await page.evaluate(() =>
      sessionStorage.getItem("partiers-booking-draft:v1:guest"),
    ),
    null,
  );
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  assert.deepEqual(errors, []);
  await context.close();
  const reduced = await browser.newContext({
    reducedMotion: "reduce",
    viewport: { width: 360, height: 800 },
  });
  const edge = await reduced.newPage();
  await edge.addInitScript(() => {
    window.motionSeen = false;
    function sample() {
      for (const el of document.querySelectorAll("[data-motion]")) {
        const transform = getComputedStyle(el).transform;
        if (transform !== "none" && transform !== "matrix(1, 0, 0, 1, 0, 0)")
          window.motionSeen = true;
      }
      requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
  await edge.route("**/api/availability?*", (route) =>
    route.fulfill({ status: 500, json: { error: "Temporary lookup failure" } }),
  );
  await edge.goto(baseURL);
  await edge.getByRole("button", { name: "Next month" }).click();
  await edge
    .locator('[data-motion="entrance"].grid button:not([disabled])')
    .filter({ hasText: /^1$/ })
    .click();
  await edge.getByRole("button", { name: "Next", exact: true }).click();
  await expect(edge.getByRole("radio", { name: /^12:00 PM/ })).toHaveCount(0);
  await expect(
    edge.getByRole("button", { name: "Try again" }),
  ).toBeVisible();
  await edge.unroute("**/api/availability?*");
  await edge.route("**/api/availability?*", (route) =>
    route.fulfill({ json: { taken: [], blocked: true } }),
  );
  await edge.getByRole("button", { name: "Try again" }).click();
  await expect(
    edge.getByText("Sorry, we’re not available that day."),
  ).toBeVisible();
  await expect(edge.getByRole("radio", { name: /^12:00 PM/ })).toHaveCount(0);
  await edge.getByRole("button", { name: "Next", exact: true }).click();
  await expect(edge.locator("form")).toContainText(
    "not available that day",
  );
  assert.equal(
    await edge.evaluate(() => window.motionSeen),
    false,
    "Wizard steps stay still with reduced motion",
  );
  await edge.unroute("**/api/availability?*");
  await edge.evaluate(
    ({ date, contact }) =>
      sessionStorage.setItem(
        "partiers-booking-draft:v1:guest",
        JSON.stringify({
          version: 1,
          savedAt: Date.now(),
          step: 4,
          values: {
            date,
            time: "12:00",
            durationMinutes: 120,
            eventType: "birthday",
            location: "Test park",
            activities: [],
            notes: "",
            parentName: "Sample",
            contact,
            childName: "Sample",
            childAge: "6",
            numberOfChildren: "1",
          },
        }),
      ),
    { date, contact },
  );
  await edge.route("**/api/bookings", (route) =>
    route.fulfill({ status: 201, json: { referenceCode: "PT-TEST" } }),
  );
  await edge.reload();
  await edge.getByRole("button", { name: "Send my request" }).click();
  await expect(
    edge.getByRole("heading", { name: /Your request is in/ }),
  ).toBeVisible();
  assert.equal(
    await edge.locator("[data-booking-celebration]").count(),
    0,
    "No confetti with reduced motion",
  );
  await reduced.close();
  console.log(
    "PASS: five-step guest booking, validation, overlap slots, Back/Edit, refresh persistence, send failure/conflict recovery, real save/reference, draft cleanup, failed/blocked availability, reduced-motion steps/confetti, celebration pixels and 360px layout.",
  );
} finally {
  try {
    await browser?.close();
  } finally {
    try {
      await client
        .db(process.env.MONGODB_DB || "partiers")
        .collection("bookings")
        .deleteMany({ $or: [{ _id: fixtureId }, { contact }] });
    } finally {
      await client.close();
    }
  }
}
