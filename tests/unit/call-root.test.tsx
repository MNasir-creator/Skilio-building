import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  userId: null as string | null,
  callSessionAction: vi.fn(),
}));

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("@/lib/env", () => ({ readPublicEnv: () => ({ ok: true }) }));
vi.mock("@/lib/supabase/client", () => ({
  createSupabaseBrowserClient: () => ({
    auth: {
      getSession: async () => ({
        data: { session: mocks.userId ? { user: { id: mocks.userId } } : null },
      }),
    },
  }),
}));
vi.mock("@/server/actions/hire-chat", () => ({
  callSessionAction: mocks.callSessionAction,
}));
// Show what the call system is given, instead of the real one.
vi.mock("@/components/calls/call-provider", () => ({
  CallProvider: ({
    meId,
    transport,
    children,
  }: {
    meId: string | null;
    transport: string;
    children: React.ReactNode;
  }) => (
    <div data-testid="calls" data-me={meId ?? "nobody"} data-transport={transport}>
      {children}
    </div>
  ),
}));

const { CallRoot, CallSessionSeed } = await import("@/components/calls/call-root");

const session = (meId: string) => ({ meId, iceServers: [], transport: "livekit" as const });

describe("one call system for the whole site", () => {
  beforeEach(() => {
    mocks.userId = null;
    mocks.callSessionAction.mockReset();
  });

  it("asks nothing when nobody is signed in", async () => {
    render(<CallRoot>page</CallRoot>);
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.getByTestId("calls")).toHaveAttribute("data-me", "nobody");
    expect(mocks.callSessionAction).not.toHaveBeenCalled();
  });

  it("asks the server once for the signed-in person (public pages)", async () => {
    mocks.userId = "u1";
    mocks.callSessionAction.mockResolvedValue(session("u1"));
    render(<CallRoot>page</CallRoot>);
    await waitFor(() => expect(screen.getByTestId("calls")).toHaveAttribute("data-me", "u1"));
    expect(screen.getByTestId("calls")).toHaveAttribute("data-transport", "livekit");
    expect(mocks.callSessionAction).toHaveBeenCalledOnce();
  });

  it("is ready at once on signed-in pages, with no request", async () => {
    mocks.userId = "u1";
    render(
      <CallRoot>
        <CallSessionSeed session={session("u1")} />
      </CallRoot>,
    );
    await waitFor(() => expect(screen.getByTestId("calls")).toHaveAttribute("data-me", "u1"));
    await new Promise((r) => setTimeout(r, 50));
    expect(mocks.callSessionAction).not.toHaveBeenCalled();
  });

  it("tries again when the server does not answer", async () => {
    mocks.userId = "u1";
    mocks.callSessionAction
      .mockRejectedValueOnce(new Error("network"))
      .mockResolvedValue(session("u1"));
    render(<CallRoot>page</CallRoot>);
    await waitFor(() => expect(screen.getByTestId("calls")).toHaveAttribute("data-me", "u1"), {
      timeout: 4000,
    });
    expect(mocks.callSessionAction).toHaveBeenCalledTimes(2);
  });

  it("stays off for someone not set up yet", async () => {
    mocks.userId = "u1";
    mocks.callSessionAction.mockResolvedValue(null);
    render(<CallRoot>page</CallRoot>);
    await waitFor(() => expect(mocks.callSessionAction).toHaveBeenCalledOnce());
    expect(screen.getByTestId("calls")).toHaveAttribute("data-me", "nobody");
  });
});
