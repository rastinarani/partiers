import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Footer from "./Footer";
import { HomeFaq, HomeTestimonials } from "./HomeSections";
import EmptyState from "./EmptyState";

describe("honest contact details and empty states", () => {
  it("footer shows the corrected email", () => {
    const html = renderToStaticMarkup(<Footer />);
    expect(html).toContain("mailto:nikkitheawesome@gmail.com");
    expect(html).not.toContain("nikkitheawsome@gmail.com");
  });

  it("home reviews area invites the first review without stars, names or counts", () => {
    const html = renderToStaticMarkup(<HomeTestimonials reviews={[]} />);
    expect(html).toContain("No reviews yet");
    expect(html).toContain('href="/reviews#leave-review"');
    expect(html).not.toMatch(/★|out of 5|families love/i);
  });

  it("empty states can use the right heading level for the page", () => {
    const html = renderToStaticMarkup(<EmptyState level={2} title="No reviews yet" description="d" />);
    expect(html).toContain("<h2");
  });
});

describe("phone number and reply time", () => {
  it("footer has a click-to-call link", () => {
    expect(renderToStaticMarkup(<Footer />)).toContain('href="tel:7785808235"');
  });

  it("FAQ offers calling as well as email", () => {
    const html = renderToStaticMarkup(<HomeFaq />);
    expect(html).toContain("Can I call or email instead?");
    expect(html).toContain('href="tel:7785808235"');
  });
});
