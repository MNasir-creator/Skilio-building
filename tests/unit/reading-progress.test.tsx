import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReadingProgress } from "@/components/courses/reading-progress";

function scrollTo(y: number) {
  vi.spyOn(window, "scrollY", "get").mockReturnValue(y);
  act(() => {
    window.dispatchEvent(new Event("scroll"));
  });
}

describe("ReadingProgress", () => {
  it("fills the bar and offers back to top only further down", () => {
    vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(2000);
    vi.spyOn(window, "innerHeight", "get").mockReturnValue(1000);
    render(<ReadingProgress />);
    expect(screen.getByTestId("reading-bar")).toHaveStyle({ width: "0%" });
    expect(screen.queryByRole("button", { name: "Back to top" })).not.toBeInTheDocument();
    scrollTo(800);
    expect(screen.getByTestId("reading-bar")).toHaveStyle({ width: "80%" });
    expect(screen.getByRole("button", { name: "Back to top" })).toBeInTheDocument();
  });
});
