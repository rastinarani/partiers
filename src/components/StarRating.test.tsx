import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import StarRating from "./StarRating";

it("draws stars as icons, filled for the rating, and reads the rating out in words", () => {
  const html = renderToStaticMarkup(<StarRating value={4} readOnly />);
  expect(html).not.toMatch(/★|☆/);
  expect(html).toContain('aria-label="4 out of 5 stars"');
  expect(html.match(/fill="currentColor"/g)).toHaveLength(4);
});
