import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { LoadingState } from "@/components/states/loading-state";

describe("state components", () => {
  it("announces loading to screen readers", () => {
    render(<LoadingState label="Loading lessons" />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading lessons");
  });

  it("renders error as an alert", () => {
    render(<ErrorState title="Could not load" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Could not load");
  });

  it("renders empty state text and action", () => {
    render(<EmptyState title="Nothing yet" action={<button>Start</button>} />);
    expect(screen.getByText("Nothing yet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start" })).toBeInTheDocument();
  });
});
