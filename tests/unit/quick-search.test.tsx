import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

import { QuickSearch } from "@/components/layout/quick-search";

const pages = [
  { href: "/problems", label: "Problems" },
  { href: "/hackathons", label: "Hackathons" },
];

describe("QuickSearch", () => {
  it("opens with Ctrl+K, filters, and Enter opens the first match", async () => {
    render(<QuickSearch pages={pages} />);
    await userEvent.keyboard("{Control>}k{/Control}");
    await userEvent.type(screen.getByLabelText("Find a page or course"), "hack");
    expect(screen.queryByRole("link", { name: /Problems/ })).not.toBeInTheDocument();
    await userEvent.keyboard("{Enter}");
    expect(push).toHaveBeenCalledWith("/hackathons");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("says so when nothing matches", async () => {
    render(<QuickSearch pages={pages} />);
    await userEvent.click(screen.getByRole("button", { name: "Quick search" }));
    await userEvent.type(screen.getByLabelText("Find a page or course"), "zzz");
    expect(screen.getByText("Nothing matches.")).toBeInTheDocument();
  });
});
