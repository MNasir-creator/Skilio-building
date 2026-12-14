"use client";

import { useEffect, useRef, useState } from "react";
import {
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  PhoneOff,
  ShieldCheck,
  Video,
  VideoOff,
} from "lucide-react";
import { Avatar } from "@/components/community/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatCallDuration } from "@/lib/webrtc";
import type { CallView } from "@/components/calls/call-provider";
import type { CallPeer } from "@/server/actions/hire-chat";

function StreamVideo({
  stream,
  muted,
  mirrored,
  className,
  label,
}: {
  stream: MediaStream | null;
  muted?: boolean;
  mirrored?: boolean;
  className?: string;
  label: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.srcObject !== stream) el.srcObject = stream;
    if (stream) void el.play().catch(() => {});
  }, [stream]);
  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      muted={muted}
      aria-label={label}
      className={cn("size-full object-cover", mirrored && "-scale-x-100", className)}
    />
  );
}

function CallTimer({ since }: { since: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return <span className="font-mono tabular-nums">{formatCallDuration((now - since) / 1000)}</span>;
}

const phaseText = {
  starting: "Starting your camera…",
  ringing: "Ringing…",
  connecting: "Connecting…",
  live: "",
  reconnecting: "Reconnecting…",
} as const;

function RoundControl({
  label,
  pressed,
  onClick,
  children,
  danger,
  disabled,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex size-12 cursor-pointer items-center justify-center rounded-full transition-[background-color,transform] duration-150 outline-none hover:-translate-y-px focus-visible:ring-2 focus-visible:ring-leaf focus-visible:ring-offset-2 focus-visible:ring-offset-stage active:scale-95 disabled:pointer-events-none disabled:opacity-40 motion-reduce:transform-none sm:size-14 [&_svg]:size-5",
        danger
          ? "w-16 bg-destructive text-destructive-foreground hover:bg-destructive/90 sm:w-20"
          : pressed
            ? "bg-stage-foreground text-stage hover:bg-stage-foreground/90"
            : "bg-stage-foreground/12 text-stage-foreground hover:bg-stage-foreground/20",
      )}
    >
      {children}
    </button>
  );
}

type CallScreenProps = {
  view: Extract<CallView, { kind: "call" }>;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  micOn: boolean;
  camOn: boolean;
  hasCamera: boolean;
  /** True when the video travels through LiveKit rather than straight between the devices. */
  relayed: boolean;
  onToggleMic: () => void;
  onToggleCam: () => void;
  onHangUp: () => void;
};

/** What the call says about where the video goes. */
export function privacyNote(relayed: boolean) {
  return relayed
    ? "Video goes through an encrypted connection and is never recorded."
    : "Video goes straight between your two devices and is never recorded.";
}

/** Full-screen call: their video large, yours small, controls at the bottom. */
export function CallScreen({
  view,
  localStream,
  remoteStream,
  micOn,
  camOn,
  hasCamera,
  relayed,
  onToggleMic,
  onToggleCam,
  onHangUp,
  onMinimise,
}: CallScreenProps & { onMinimise: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const live = view.phase === "live" || view.phase === "reconnecting";
  const showRemote = live && remoteStream;

  useEffect(() => {
    dialogRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const status = phaseText[view.phase];

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="call-title"
      aria-describedby="call-status"
      tabIndex={-1}
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-stage text-stage-foreground outline-none"
    >
      {/* Their video, or their picture while the call connects. */}
      <div className="absolute inset-0">
        {showRemote ? (
          <StreamVideo stream={remoteStream} label={`Video from ${view.peer.name}`} />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-6 bg-[radial-gradient(ellipse_at_center,color-mix(in_oklch,var(--leaf)_14%,transparent),transparent_60%)] px-6 text-center">
            <div
              className={cn(
                "m-enter rounded-full",
                (view.phase === "ringing" || view.phase === "connecting") && "m-ring",
              )}
            >
              <Avatar
                username={view.peer.username}
                name={view.peer.name}
                hasAvatar={view.peer.hasAvatar}
                size="xl"
                className="border-stage-foreground/20"
              />
            </div>
          </div>
        )}
        {view.phase === "reconnecting" ? (
          <div className="absolute inset-0 bg-stage/60" aria-hidden="true" />
        ) : null}
      </div>

      {/* Shrink the call to a corner, to use the site while talking. */}
      <button
        type="button"
        onClick={onMinimise}
        aria-label="Minimise call"
        title="Minimise call"
        className="absolute top-4 left-4 z-20 inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-stage-foreground/12 text-stage-foreground transition-colors outline-none hover:bg-stage-foreground/20 focus-visible:ring-2 focus-visible:ring-leaf focus-visible:ring-offset-2 focus-visible:ring-offset-stage [&_svg]:size-5"
      >
        <Minimize2 aria-hidden="true" />
      </button>

      {/* Name and state */}
      <header className="relative z-10 flex flex-col items-center gap-1 bg-gradient-to-b from-stage/80 to-transparent px-4 pt-8 pb-12 text-center">
        <h2 id="call-title" className="m-enter text-2xl font-semibold sm:text-3xl">
          {view.peer.name}
        </h2>
        <p
          id="call-status"
          aria-live="polite"
          className="m-enter text-sm text-stage-foreground/80"
          style={{ "--d": 1 } as React.CSSProperties}
        >
          {view.phase === "live" && view.startedAt ? <CallTimer since={view.startedAt} /> : status}
        </p>
      </header>

      <div className="flex-1" />

      {/* Your own video */}
      <div className="absolute right-4 bottom-28 z-10 aspect-[3/4] w-28 overflow-hidden rounded-2xl border border-stage-foreground/20 bg-stage shadow-2xl sm:right-6 sm:bottom-32 sm:aspect-video sm:w-56">
        {localStream && hasCamera && camOn ? (
          <StreamVideo stream={localStream} muted mirrored label="Your video" />
        ) : (
          <div className="flex size-full items-center justify-center text-stage-foreground/70">
            <VideoOff className="size-6" aria-hidden="true" />
            <span className="sr-only">Your camera is off</span>
          </div>
        )}
        {!micOn ? (
          <span className="absolute top-2 left-2 rounded-full bg-stage/80 p-1">
            <MicOff className="size-3.5" aria-hidden="true" />
            <span className="sr-only">Your microphone is muted</span>
          </span>
        ) : null}
      </div>

      {/* Controls */}
      <footer className="relative z-10 flex flex-col items-center gap-3 bg-gradient-to-t from-stage/90 to-transparent px-4 pt-10 pb-6">
        <div
          className="m-enter flex items-center gap-3 rounded-full border border-stage-foreground/10 bg-stage/70 p-2 backdrop-blur-md sm:gap-4"
          style={{ "--d": 2 } as React.CSSProperties}
        >
          <RoundControl
            label={micOn ? "Mute microphone" : "Unmute microphone"}
            pressed={!micOn}
            onClick={onToggleMic}
            disabled={!localStream}
          >
            {micOn ? <Mic aria-hidden="true" /> : <MicOff aria-hidden="true" />}
          </RoundControl>
          <RoundControl
            label={camOn ? "Turn camera off" : "Turn camera on"}
            pressed={!camOn}
            onClick={onToggleCam}
            disabled={!localStream || !hasCamera}
          >
            {camOn && hasCamera ? <Video aria-hidden="true" /> : <VideoOff aria-hidden="true" />}
          </RoundControl>
          <RoundControl label="Hang up" onClick={onHangUp} danger>
            <PhoneOff aria-hidden="true" />
          </RoundControl>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-stage-foreground/70">
          <ShieldCheck className="size-3.5" aria-hidden="true" />
          {privacyNote(relayed)}
        </p>
      </footer>
    </div>
  );
}

/**
 * The call shrunk to a corner: their video small, with mute, hang up and a
 * button back to full screen. Not modal, so the rest of the site stays usable
 * and the call keeps going on every page.
 */
export function CallMini({
  view,
  localStream,
  remoteStream,
  micOn,
  onToggleMic,
  onHangUp,
  onExpand,
}: Pick<
  CallScreenProps,
  "view" | "localStream" | "remoteStream" | "micOn" | "onToggleMic" | "onHangUp"
> & { onExpand: () => void }) {
  const expandRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    expandRef.current?.focus();
  }, []);
  const live = view.phase === "live" || view.phase === "reconnecting";
  const showRemote = live && remoteStream;
  return (
    <section
      aria-label={`Video call with ${view.peer.name}`}
      className="m-enter fixed right-4 bottom-4 z-50 w-64 overflow-hidden rounded-2xl border border-stage-foreground/15 bg-stage text-stage-foreground shadow-2xl sm:right-6 sm:bottom-6 sm:w-72"
    >
      <div className="relative aspect-video bg-stage">
        {showRemote ? (
          <StreamVideo stream={remoteStream} label={`Video from ${view.peer.name}`} />
        ) : (
          <div className="flex size-full items-center justify-center">
            <Avatar
              username={view.peer.username}
              name={view.peer.name}
              hasAvatar={view.peer.hasAvatar}
              size="md"
              className="border-stage-foreground/20"
            />
          </div>
        )}
        {view.phase === "reconnecting" ? (
          <div className="absolute inset-0 bg-stage/60" aria-hidden="true" />
        ) : null}
      </div>
      <div className="flex items-center gap-2 p-2.5">
        <div className="min-w-0 flex-1 px-1">
          <p className="truncate text-sm font-semibold">{view.peer.name}</p>
          <p aria-live="polite" className="truncate text-xs text-stage-foreground/80">
            {view.phase === "live" && view.startedAt ? (
              <CallTimer since={view.startedAt} />
            ) : (
              phaseText[view.phase]
            )}
          </p>
        </div>
        <MiniControl
          label={micOn ? "Mute microphone" : "Unmute microphone"}
          pressed={!micOn}
          onClick={onToggleMic}
          disabled={!localStream}
        >
          {micOn ? <Mic aria-hidden="true" /> : <MicOff aria-hidden="true" />}
        </MiniControl>
        <MiniControl ref={expandRef} label="Back to full screen" onClick={onExpand}>
          <Maximize2 aria-hidden="true" />
        </MiniControl>
        <MiniControl label="Hang up" onClick={onHangUp} danger>
          <PhoneOff aria-hidden="true" />
        </MiniControl>
      </div>
    </section>
  );
}

function MiniControl({
  label,
  pressed,
  onClick,
  children,
  danger,
  disabled,
  ref,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  danger?: boolean;
  disabled?: boolean;
  ref?: React.Ref<HTMLButtonElement>;
}) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-leaf focus-visible:ring-offset-2 focus-visible:ring-offset-stage disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4",
        danger
          ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
          : pressed
            ? "bg-stage-foreground text-stage hover:bg-stage-foreground/90"
            : "bg-stage-foreground/12 text-stage-foreground hover:bg-stage-foreground/20",
      )}
    >
      {children}
    </button>
  );
}

/** The card that rings when someone calls you. */
export function IncomingCallCard({
  peer,
  title,
  onAccept,
  onDecline,
}: {
  peer: CallPeer;
  title: string;
  onAccept: () => void;
  onDecline: () => void;
}) {
  const acceptRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    acceptRef.current?.focus();
  }, []);
  return (
    <div
      role="alertdialog"
      aria-labelledby="incoming-call-title"
      aria-describedby="incoming-call-desc"
      className="m-enter fixed inset-x-4 bottom-4 z-50 rounded-2xl border border-border bg-card p-4 shadow-[0_24px_48px_-16px_color-mix(in_oklch,var(--foreground)_35%,transparent)] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-96"
    >
      <div className="flex items-center gap-4">
        <div className="m-ring rounded-full">
          <Avatar username={peer.username} name={peer.name} hasAvatar={peer.hasAvatar} size="md" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-primary">Incoming video call</p>
          <p id="incoming-call-title" className="truncate font-display text-lg font-semibold">
            {peer.name}
          </p>
          <p id="incoming-call-desc" className="truncate text-sm text-muted-foreground">
            About: {title}
          </p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={onDecline} className="text-destructive">
          <PhoneOff aria-hidden="true" /> Decline
        </Button>
        <Button ref={acceptRef} onClick={onAccept}>
          <Video aria-hidden="true" /> Accept
        </Button>
      </div>
    </div>
  );
}

export function CallEndedToast({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="m-enter fixed inset-x-4 bottom-4 z-50 mx-auto flex w-fit max-w-[calc(100%-2rem)] items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm shadow-lg sm:bottom-6"
    >
      <PhoneOff className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      {message}
    </div>
  );
}
