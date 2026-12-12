import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CallEndedToast, IncomingCallCard } from "@/components/calls/call-screen";
import {
  DEFAULT_ICE_SERVERS,
  messageSchema,
  parseIceServers,
  sdpSchema,
} from "@/lib/validation/hire-chat";
import { callEndMessage, formatCallDuration, mediaErrorMessage } from "@/lib/webrtc";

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
  it("reads a TURN relay from JSON", () => {
    const turn = [{ urls: "turn:turn.example.com:3478", username: "u", credential: "p" }];
    expect(parseIceServers(JSON.stringify(turn))).toEqual(turn);
  });
  it("falls back on broken or unexpected values", () => {
    expect(parseIceServers("not json")).toBe(DEFAULT_ICE_SERVERS);
    expect(parseIceServers('[{"urls":"https://evil.example"}]')).toBe(DEFAULT_ICE_SERVERS);
    expect(parseIceServers('[{"urls":"stun:a","extra":1}]')).toBe(DEFAULT_ICE_SERVERS);
    expect(parseIceServers("[]")).toBe(DEFAULT_ICE_SERVERS);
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
