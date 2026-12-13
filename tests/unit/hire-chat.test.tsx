import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  CallEndedToast,
  CallMini,
  IncomingCallCard,
  privacyNote,
} from "@/components/calls/call-screen";
import { createHmac } from "node:crypto";
import {
  DEFAULT_ICE_SERVERS,
  endCallSchema,
  messageSchema,
  parseIceServers,
  sdpSchema,
} from "@/lib/validation/hire-chat";
import { callEndMessage, formatCallDuration, mediaErrorMessage } from "@/lib/webrtc";
import { TURN_TTL_SECONDS, cloudflareTurnServer, turnServerFor } from "@/server/turn";

vi.mock("next/image", () => ({
  default: (props: { alt: string }) => <span role="img" aria-label={props.alt} />,
}));
vi.mock("@/server/actions/hire-chat", () => ({}));

describe("hire messages", () => {
  it("trims messages and keeps them between 1 and 2,000 characters", () => {
    expect(messageSchema.parse("  hello  ")).toBe("hello");
    expect(messageSchema.safeParse("   ").success).toBe(false);
    expect(messageSchema.safeParse("x".repeat(2001)).success).toBe(false);
  });
});

describe("call offers", () => {
  it("accepts a session description and refuses anything else", () => {
    expect(sdpSchema.safeParse("v=0\r\no=- 1 2 IN IP4 127.0.0.1\r\n").success).toBe(true);
    expect(sdpSchema.safeParse("<script>alert(1)</script>").success).toBe(false);
    expect(sdpSchema.safeParse("v=0").success).toBe(false);
    expect(sdpSchema.safeParse("v=0" + "a".repeat(20000)).success).toBe(false);
  });
});

describe("ICE servers", () => {
  it("uses free STUN servers when nothing is set", () => {
    expect(parseIceServers(undefined)).toBe(DEFAULT_ICE_SERVERS);
    expect(parseIceServers("  ")).toBe(DEFAULT_ICE_SERVERS);
    expect(
      DEFAULT_ICE_SERVERS.flatMap((s) => [s.urls].flat()).every((u) => u.startsWith("stun:")),
    ).toBe(true);
  });
  it("reads public STUN servers from JSON", () => {
    const stun = [{ urls: "stun:stun.example.com:3478" }];
    expect(parseIceServers(JSON.stringify(stun))).toEqual(stun);
  });
  it("refuses fixed TURN passwords, which would reach every browser", () => {
    const turn = [{ urls: "turn:turn.example.com:3478", username: "u", credential: "p" }];
    expect(parseIceServers(JSON.stringify(turn))).toBe(DEFAULT_ICE_SERVERS);
  });
  it("falls back on broken or unexpected values", () => {
    expect(parseIceServers("not json")).toBe(DEFAULT_ICE_SERVERS);
    expect(parseIceServers('[{"urls":"https://evil.example"}]')).toBe(DEFAULT_ICE_SERVERS);
    expect(parseIceServers('[{"urls":"stun:a","extra":1}]')).toBe(DEFAULT_ICE_SERVERS);
    expect(parseIceServers("[]")).toBe(DEFAULT_ICE_SERVERS);
  });
});

describe("TURN relay passwords", () => {
  const secret = "a-shared-secret-of-16+";
  const user = "00000000-0000-0000-0000-0000000000c1";
  it("are made per person and expire", () => {
    const server = turnServerFor(
      user,
      "turn:t.example.com:3478, turns:t.example.com:5349",
      secret,
      1000,
    );
    const username = `${1000 + TURN_TTL_SECONDS}:${user}`;
    expect(server).toEqual({
      urls: ["turn:t.example.com:3478", "turns:t.example.com:5349"],
      username,
      credential: createHmac("sha1", secret).update(username).digest("base64"),
    });
    expect(server?.credential).not.toContain(secret);
  });
  it("are off unless the relay is fully set up", () => {
    expect(turnServerFor(user, undefined, secret)).toBeNull();
    expect(turnServerFor(user, "turn:t.example.com", undefined)).toBeNull();
    expect(turnServerFor(user, "turn:t.example.com", "short")).toBeNull();
    expect(turnServerFor(user, "https://evil.example", secret)).toBeNull();
  });
});

describe("Cloudflare TURN relay", () => {
  const reply = (body: unknown, status = 200) =>
    vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

  it("asks Cloudflare for short-lived credentials and drops port 53", async () => {
    const fetcher = reply({
      iceServers: [
        { urls: ["stun:stun.cloudflare.com:3478", "stun:stun.cloudflare.com:53"] },
        {
          urls: [
            "turn:turn.cloudflare.com:3478?transport=udp",
            "turn:turn.cloudflare.com:53?transport=udp",
            "turns:turn.cloudflare.com:443?transport=tcp",
          ],
          username: "u-123",
          credential: "p-456",
        },
      ],
    });
    const server = await cloudflareTurnServer("key_abcdef12", "token-xyz", fetcher);
    expect(server).toEqual({
      urls: [
        "turn:turn.cloudflare.com:3478?transport=udp",
        "turns:turn.cloudflare.com:443?transport=tcp",
      ],
      username: "u-123",
      credential: "p-456",
    });
    const [url, init] = (fetcher as unknown as ReturnType<typeof vi.fn>).mock.calls[0]!;
    expect(url).toBe(
      "https://rtc.live.cloudflare.com/v1/turn/keys/key_abcdef12/credentials/generate-ice-servers",
    );
    expect(init.headers.Authorization).toBe("Bearer token-xyz");
    expect(JSON.parse(init.body)).toEqual({ ttl: TURN_TTL_SECONDS });
  });

  it("accepts the older single-object reply", async () => {
    const server = await cloudflareTurnServer(
      "key_abcdef12",
      "t",
      reply({
        iceServers: { urls: ["turn:turn.cloudflare.com:3478"], username: "a", credential: "b" },
      }),
    );
    expect(server?.username).toBe("a");
  });

  it("returns nothing when not set up, refused or broken", async () => {
    const never = vi.fn() as unknown as typeof fetch;
    expect(await cloudflareTurnServer(undefined, "t", never)).toBeNull();
    expect(await cloudflareTurnServer("key_abcdef12", "", never)).toBeNull();
    expect(await cloudflareTurnServer("../evil/path", "t", never)).toBeNull();
    expect(never).not.toHaveBeenCalled();
    expect(await cloudflareTurnServer("key_abcdef12", "t", reply({ error: "no" }, 401))).toBeNull();
    expect(await cloudflareTurnServer("key_abcdef12", "t", reply({ nope: 1 }))).toBeNull();
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const throwing = vi.fn(async () => {
      throw new Error("timeout");
    }) as unknown as typeof fetch;
    expect(await cloudflareTurnServer("key_abcdef12", "t", throwing)).toBeNull();
    errors.mockRestore();
  });

  it("never hands out a server without a password", async () => {
    const server = await cloudflareTurnServer(
      "key_abcdef12",
      "t",
      reply({ iceServers: [{ urls: ["turn:turn.cloudflare.com:3478"] }] }),
    );
    expect(server).toBeNull();
  });
});

describe("hanging up", () => {
  it("accepts only a call id and a known reason", () => {
    const callId = "00000000-0000-4000-8000-000000000001";
    expect(endCallSchema.safeParse({ callId }).success).toBe(true);
    expect(endCallSchema.safeParse({ callId, reason: "timeout" }).success).toBe(true);
    expect(endCallSchema.safeParse({ callId, reason: "media" }).success).toBe(true);
    expect(endCallSchema.safeParse({ callId, reason: "other" }).success).toBe(false);
    expect(endCallSchema.safeParse({ callId: "x" }).success).toBe(false);
  });
});

describe("call helpers", () => {
  it("formats call length", () => {
    expect(formatCallDuration(7)).toBe("0:07");
    expect(formatCallDuration(765)).toBe("12:45");
    expect(formatCallDuration(3723)).toBe("1:02:03");
    expect(formatCallDuration(-5)).toBe("0:00");
  });
  it("says why a call stopped, from each side", () => {
    expect(callEndMessage("declined", true)).toBe("They declined the call.");
    expect(callEndMessage("missed", true)).toBe("No answer.");
    expect(callEndMessage("missed", false)).toBe("Missed call.");
    expect(callEndMessage("ended", false)).toBe("Call ended.");
    expect(callEndMessage("failed", true)).toMatch(/could not join/);
    expect(callEndMessage("failed", true)).not.toMatch(/declined/);
    expect(callEndMessage("failed", false)).toMatch(/could not start/);
  });
  it("explains camera problems in plain words", () => {
    expect(mediaErrorMessage(new DOMException("x", "NotAllowedError"))).toMatch(/Allow camera/);
    expect(mediaErrorMessage(new DOMException("x", "NotReadableError"))).toMatch(/busy/);
    expect(mediaErrorMessage(new Error("unsupported"))).toMatch(/cannot make video calls/);
    expect(mediaErrorMessage("weird")).toMatch(/could not start/);
  });
});

describe("incoming call card", () => {
  it("shows who is calling and focuses Accept", async () => {
    const onAccept = vi.fn();
    const onDecline = vi.fn();
    render(
      <IncomingCallCard
        peer={{ name: "Acme Data", username: "buyer", hasAvatar: false }}
        title="Sales dashboard"
        onAccept={onAccept}
        onDecline={onDecline}
      />,
    );
    const dialog = screen.getByRole("alertdialog", { name: "Acme Data" });
    expect(dialog).toHaveTextContent("Incoming video call");
    expect(dialog).toHaveTextContent("About: Sales dashboard");
    expect(screen.getByRole("button", { name: "Accept" })).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Decline" }));
    expect(onDecline).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole("button", { name: "Accept" }));
    expect(onAccept).toHaveBeenCalledOnce();
  });
  it("announces when a call ends", () => {
    render(<CallEndedToast message="Missed call." />);
    expect(screen.getByRole("status")).toHaveTextContent("Missed call.");
  });
});

describe("minimised call", () => {
  const view = {
    kind: "call" as const,
    callId: "c1",
    requestId: "r1",
    peer: { name: "Acme Data", username: "buyer", hasAvatar: false },
    iCalled: true,
    phase: "connecting" as const,
    startedAt: null,
  };

  it("stays out of the way, not a dialog, with mute, full screen and hang up", async () => {
    const onToggleMic = vi.fn();
    const onHangUp = vi.fn();
    const onExpand = vi.fn();
    const audio = { getTracks: () => [] } as unknown as MediaStream;
    render(
      <>
        <a href="/dashboard">Dashboard</a>
        <CallMini
          view={view}
          localStream={audio}
          remoteStream={null}
          micOn
          onToggleMic={onToggleMic}
          onHangUp={onHangUp}
          onExpand={onExpand}
        />
      </>,
    );
    const mini = screen.getByRole("region", { name: "Video call with Acme Data" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(mini).toHaveTextContent("Connecting");
    expect(screen.getByRole("button", { name: "Back to full screen" })).toHaveFocus();
    // The page underneath stays usable.
    expect(screen.getByRole("link", { name: "Dashboard" })).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Mute microphone" }));
    await userEvent.click(screen.getByRole("button", { name: "Back to full screen" }));
    await userEvent.click(screen.getByRole("button", { name: "Hang up" }));
    expect(onToggleMic).toHaveBeenCalledOnce();
    expect(onExpand).toHaveBeenCalledOnce();
    expect(onHangUp).toHaveBeenCalledOnce();
  });

  it("says where the video goes for each kind of call", () => {
    expect(privacyNote(false)).toMatch(/straight between your two devices/);
    expect(privacyNote(true)).not.toMatch(/straight between/);
    expect(privacyNote(true)).toMatch(/never recorded/);
  });
});
