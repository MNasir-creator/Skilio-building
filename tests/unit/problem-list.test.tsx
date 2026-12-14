import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

import { ProblemList, type ProblemRow } from "@/components/problems/problem-list";

const row = (slug: string, solved: boolean): ProblemRow => ({
  slug,
  title: slug,
  summary: "A problem.",
  topic: "Basics",
  difficulty: "easy",
  isSample: false,
  solved,
});

describe("Surprise me", () => {
  it("opens an unsolved problem when one is left", async () => {
    render(<ProblemList rows={[row("done", true), row("todo", false)]} signedIn />);
    await userEvent.click(screen.getByRole("button", { name: "Surprise me" }));
    expect(push).toHaveBeenCalledWith("/problems/todo");
  });

  it("is off when the filters match nothing", async () => {
    render(<ProblemList rows={[row("todo", false)]} signedIn />);
    await userEvent.type(screen.getByLabelText("Search problems"), "zzz");
    expect(screen.getByRole("button", { name: "Surprise me" })).toBeDisabled();
  });
});
