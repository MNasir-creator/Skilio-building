import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CourseCover, coverSeed } from "@/components/learn/course-cover";

const markup = (slug: string) => render(<CourseCover slug={slug} />).container.innerHTML;

describe("generated course covers", () => {
  it("draws the same picture for the same slug", () => {
    expect(markup("python-tutorial")).toBe(markup("python-tutorial"));
    expect(coverSeed("python-tutorial")).toBe(coverSeed("python-tutorial"));
  });

  it("draws different pictures for different slugs", () => {
    expect(markup("python-tutorial")).not.toBe(markup("pandas-tutorial"));
  });

  it("is decorative and fills its frame", () => {
    const svg = render(<CourseCover slug="numpy-tutorial" />).container.querySelector("svg")!;
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.getAttribute("preserveAspectRatio")).toBe("xMidYMid slice");
    expect(svg.querySelectorAll("path").length).toBeGreaterThanOrEqual(5);
  });
});
