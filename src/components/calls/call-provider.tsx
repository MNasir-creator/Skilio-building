"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  CallEndedToast,
  CallMini,
  CallScreen,
  IncomingCallCard,
} from "@/components/calls/call-screen";
import { readPublicEnv } from "@/lib/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { joinLiveKitCall, type LiveKitCall } from "@/lib/livekit-call";
import {
  LIVEKIT_SIGNAL,
  RING_SECONDS,
  type EndCallReason,
  type IceServer,
} from "@/lib/validation/hire-chat";
import {
  callEndMessage,
  getCallMedia,
  mediaErrorMessage,
  stopStream,
  waitForIceGathering,
  type CallEndStatus,
} from "@/lib/webrtc";
import {
  answerHireCallAction,
  callIceServersAction,
  endHireCallAction,
  incomingHireCallAction,
  liveKitJoinAction,
  startHireCallAction,
  type CallPeer,
} from "@/server/actions/hire-chat";

export type CallPhase = "starting" | "ringing" | "connecting" | "live" | "reconnecting";

export type CallView =
  | { kind: "idle" }
  | { kind: "incoming"; callId: string; requestId: string; title: string; peer: CallPeer }
  | {
      kind: "call";
      callId: string | null;
      requestId: string;
      peer: CallPeer;
      iCalled: boolean;
      phase: CallPhase;
      startedAt: number | null;
    }
  | { kind: "ended"; message: string };

type CallRow = { id: string; status: string; answer?: string | null };

interface CallContextValue {
  /** False when Supabase is not configured or the browser cannot call. */
  available: boolean;
  busy: boolean;
  startCall: (requestId: string, peer: CallPeer) => void;
}

const idle: CallContextValue = { available: false, busy: false, startCall: () => {} };

/**
 * What call buttons read, kept in a small store rather than as the context
 * value. The context value then never changes, so the call system starting
 * up (or a call starting) never makes React redraw parts of a page that are
 * still streaming in; only the buttons that read it update.
 */
type CallStore = {
  get: () => CallContextValue;
  set: (value: CallContextValue) => void;
  subscribe: (listener: () => void) => () => void;
};

function createCallStore(): CallStore {
  let value = idle;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set: (next) => {
      value = next;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

const CallContext = createContext<CallStore>(createCallStore());

export function useCalls(): CallContextValue {
  const store = useContext(CallContext);
  return useSyncExternalStore(store.subscribe, store.get, () => idle);
}

/** Whether this browser can make calls (checked on the client only). */
const canCall = () =>
  readPublicEnv().ok &&
  "RTCPeerConnection" in window &&
  Boolean(navigator.mediaDevices?.getUserMedia);
const noopSubscribe = () => () => {};

const DISCONNECT_GRACE_MS = 12000;
/** After the answer, how long the video may take to connect before we give up. */
export const CONNECT_TIMEOUT_MS = 25000;
export const CONNECT_FAILED_MESSAGE =
  "The video could not connect. One of you may be on a network that blocks direct calls (often mobile data or office Wi-Fi). Try another network, or try again later.";
export const LIVEKIT_FAILED_MESSAGE =
  "The video could not connect. Check your internet connection and try again.";
const POLL_MS = 3000;

/** How a call's audio and video travel: through LiveKit, or straight between the browsers. */
export type CallTransport = "livekit" | "p2p";

/** Soft two-tone ring through Web Audio while a call is incoming. */
function useRingtone(active: boolean) {
  useEffect(() => {
    if (!active || typeof window === "undefined" || !("AudioContext" in window)) return;
    let ctx: AudioContext | null = null;
    try {
      ctx = new AudioContext();
    } catch {
      return;
    }
    const beep = () => {
      if (!ctx || ctx.state === "closed") return;
      const now = ctx.currentTime;
      for (const [offset, freq] of [
        [0, 523.25],
        [0.25, 659.25],
      ] as const) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.08, now + offset + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.22);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.25);
      }
    };
    beep();
    const timer = window.setInterval(beep, 2200);
    return () => {
      window.clearInterval(timer);
      void ctx?.close();
    };
  }, [active]);
}

/**
 * One-to-one video calls between a client and a learner on an accepted hire
 * request. Mounted once for the whole site (see CallRoot), so a call rings on
 * any page and survives moving between pages. `meId` is null while nobody
 * (or someone not onboarded yet) is signed in: then calls are off.
 */
export function CallProvider({
  meId,
  iceServers,
  transport = "p2p",
  children,
}: {
  meId: string | null;
  iceServers: IceServer[];
  /** For calls this person starts; an incoming call follows the caller's choice. */
  transport?: CallTransport;
  children: React.ReactNode;
}) {
  const [view, setView] = useState<CallView>({ kind: "idle" });
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  /** Shrunk to a corner so the person can use the site during the call. */
  const [minimised, setMinimised] = useState(false);
  /** The video of this call goes through LiveKit. */
  const [relayed, setRelayed] = useState(false);
  const available = useSyncExternalStore(noopSubscribe, canCall, () => false);

  const viewRef = useRef<CallView>(view);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const roomRef = useRef<LiveKitCall | null>(null);
  const localRef = useRef<MediaStream | null>(null);
  const callIdRef = useRef<string | null>(null);
  const attemptRef = useRef(0);
  const unwatchRef = useRef<(() => void) | null>(null);
  const unwatchIncomingRef = useRef<(() => void) | null>(null);
  const ringTimerRef = useRef<number | null>(null);
  const disconnectTimerRef = useRef<number | null>(null);
  const endedTimerRef = useRef<number | null>(null);

  const show = useCallback((next: CallView) => {
    viewRef.current = next;
    setView(next);
  }, []);

  const clearTimer = (ref: React.RefObject<number | null>) => {
    if (ref.current !== null) window.clearTimeout(ref.current);
    ref.current = null;
  };

  /** Closes everything on this side and shows `message` (or nothing). */
  const teardown = useCallback(
    (message?: string) => {
      attemptRef.current += 1;
      unwatchRef.current?.();
      unwatchRef.current = null;
      clearTimer(ringTimerRef);
      clearTimer(disconnectTimerRef);
      pcRef.current?.close();
      pcRef.current = null;
      roomRef.current?.leave();
      roomRef.current = null;
      stopStream(localRef.current);
      localRef.current = null;
      callIdRef.current = null;
      setLocalStream(null);
      setRemoteStream(null);
      setMicOn(true);
      setCamOn(true);
      setMinimised(false);
      setRelayed(false);
      clearTimer(endedTimerRef);
      if (message) {
        show({ kind: "ended", message });
        endedTimerRef.current = window.setTimeout(() => {
          if (viewRef.current.kind === "ended") show({ kind: "idle" });
        }, 3500);
      } else {
        show({ kind: "idle" });
      }
    },
    [show],
  );

  /**
   * Ends the call on both sides with a message for this side. `reason` tells
   * the other side why a ringing call stopped when it was not a refusal.
   */
  const fail = useCallback(
    (message: string, reason?: EndCallReason) => {
      const id = callIdRef.current;
      teardown(message);
      if (id) void endHireCallAction(id, reason);
    },
    [teardown],
  );

  /** The servers for this call (adds a TURN relay when one is set up). */
  const callServers = useCallback(
    () => callIceServersAction().catch(() => iceServers),
    [iceServers],
  );

  const setPhase = useCallback(
    (phase: CallPhase) => {
      const v = viewRef.current;
      if (v.kind !== "call") return;
      show({
        ...v,
        phase,
        startedAt: phase === "live" ? (v.startedAt ?? Date.now()) : v.startedAt,
      });
    },
    [show],
  );

  const createPeer = useCallback(
    (servers: IceServer[]) => {
      const pc = new RTCPeerConnection({ iceServers: servers });
      pc.ontrack = (event) => {
        const [stream] = event.streams;
        if (stream) setRemoteStream(stream);
      };
      pc.onconnectionstatechange = () => {
        if (pcRef.current !== pc) return;
        if (pc.connectionState === "connected") {
          clearTimer(disconnectTimerRef);
          clearTimer(ringTimerRef);
          setPhase("live");
        } else if (pc.connectionState === "disconnected") {
          setPhase("reconnecting");
          clearTimer(disconnectTimerRef);
          disconnectTimerRef.current = window.setTimeout(
            () => fail("The connection was lost."),
            DISCONNECT_GRACE_MS,
          );
        } else if (pc.connectionState === "failed") {
          fail(CONNECT_FAILED_MESSAGE);
        }
      };
      pcRef.current = pc;
      return pc;
    },
    [fail, setPhase],
  );

  /** Starts the "Connecting" deadline (cleared once the other person's media arrives). */
  const startConnectTimer = useCallback(
    (message: string) => {
      clearTimer(ringTimerRef);
      ringTimerRef.current = window.setTimeout(() => fail(message), CONNECT_TIMEOUT_MS);
    },
    [fail],
  );

  /** Joins the LiveKit room of a live call with this side's camera and microphone. */
  const joinRoom = useCallback(
    async (callId: string) => {
      const attempt = attemptRef.current;
      const stale = () => attempt !== attemptRef.current || callIdRef.current !== callId;
      const media = localRef.current;
      if (!media) return;
      const pass = await liveKitJoinAction(callId).catch(() => null);
      if (stale()) return;
      if (!pass?.ok) return fail(pass?.error ?? LIVEKIT_FAILED_MESSAGE);
      try {
        const call = await joinLiveKitCall({
          url: pass.url,
          token: pass.token,
          media,
          onRemoteStream: (stream) => {
            if (!stale()) setRemoteStream(stream);
          },
          onState: (state) => {
            if (stale()) return;
            if (state === "live") {
              clearTimer(disconnectTimerRef);
              clearTimer(ringTimerRef);
              setPhase("live");
            } else if (state === "lost") {
              fail("The connection was lost.");
            } else {
              setPhase("reconnecting");
              clearTimer(disconnectTimerRef);
              disconnectTimerRef.current = window.setTimeout(
                () => fail("The connection was lost."),
                DISCONNECT_GRACE_MS,
              );
            }
          },
        });
        if (stale()) return call.leave();
        roomRef.current = call;
        setRelayed(true);
      } catch {
        if (!stale()) fail(LIVEKIT_FAILED_MESSAGE);
      }
    },
    [fail, setPhase],
  );

  /** Follows one call row: the answer arriving, or the other side hanging up. */
  const watchCall = useCallback(
    (callId: string, iCalled: boolean) => {
      const supabase = createSupabaseBrowserClient();
      let channel: ReturnType<typeof supabase.channel> | null = null;
      let stopped = false;
      let answered = false;

      const handle = async (row: CallRow) => {
        if (stopped || callIdRef.current !== callId) return;
        if (
          row.status === "ended" ||
          row.status === "declined" ||
          row.status === "missed" ||
          row.status === "failed"
        ) {
          teardown(callEndMessage(row.status as CallEndStatus, iCalled));
          return;
        }
        const pc = pcRef.current;
        if (iCalled && row.status === "active" && row.answer === LIVEKIT_SIGNAL && !answered) {
          answered = true;
          setPhase("connecting");
          startConnectTimer(LIVEKIT_FAILED_MESSAGE);
          await joinRoom(callId);
          return;
        }
        if (iCalled && row.status === "active" && row.answer && pc && !answered) {
          answered = true;
          setPhase("connecting");
          // Cleared when the connection comes up ("connected" clears this timer).
          startConnectTimer(CONNECT_FAILED_MESSAGE);
          try {
            await pc.setRemoteDescription({ type: "answer", sdp: row.answer });
          } catch {
            fail("The call could not connect.");
          }
        }
      };

      const poll = async () => {
        if (stopped || document.visibilityState === "hidden") return;
        const { data } = await supabase
          .from("hire_calls")
          .select("id, status, answer")
          .eq("id", callId)
          .maybeSingle();
        if (data) await handle(data as CallRow);
      };
      const timer = window.setInterval(() => void poll(), POLL_MS);

      void (async () => {
        const { data } = await supabase.auth.getSession();
        if (stopped) return;
        if (data.session) await supabase.realtime.setAuth(data.session.access_token);
        if (stopped) return;
        channel = supabase
          .channel(`hire_call:${callId}`)
          .on(
            "postgres_changes",
            { event: "UPDATE", schema: "public", table: "hire_calls", filter: `id=eq.${callId}` },
            (payload) => void handle(payload.new as CallRow),
          )
          .subscribe((status) => {
            if (status === "SUBSCRIBED") void poll();
          });
      })();

      return () => {
        stopped = true;
        window.clearInterval(timer);
        if (channel) void supabase.removeChannel(channel);
      };
    },
    [teardown, fail, setPhase, joinRoom, startConnectTimer],
  );

  const attachMedia = (pc: RTCPeerConnection, media: MediaStream) => {
    media.getTracks().forEach((track) => pc.addTrack(track, media));
  };

  const startCall = useCallback(
    (requestId: string, peer: CallPeer) => {
      const current = viewRef.current.kind;
      if (current === "call" || current === "incoming") return;
      clearTimer(endedTimerRef);
      const attempt = ++attemptRef.current;
      const stale = () => attempt !== attemptRef.current;
      show({
        kind: "call",
        callId: null,
        requestId,
        peer,
        iCalled: true,
        phase: "starting",
        startedAt: null,
      });
      void (async () => {
        const servers = transport === "p2p" ? callServers() : null;
        let media: MediaStream;
        try {
          media = await getCallMedia();
        } catch (error) {
          if (!stale()) teardown(mediaErrorMessage(error));
          return;
        }
        if (stale()) return stopStream(media);
        localRef.current = media;
        setLocalStream(media);
        setCamOn(media.getVideoTracks().length > 0);
        // LiveKit: no connection details to swap; the room is joined once answered.
        let offer = LIVEKIT_SIGNAL;
        if (servers) {
          const list = await servers;
          if (stale()) return;
          const pc = createPeer(list);
          attachMedia(pc, media);
          // Without a camera we still want to see theirs.
          if (!media.getVideoTracks().length) pc.addTransceiver("video", { direction: "recvonly" });
          try {
            await pc.setLocalDescription(await pc.createOffer());
            await waitForIceGathering(pc);
          } catch {
            if (!stale()) teardown("The call could not be set up.");
            return;
          }
          if (stale()) return;
          offer = pc.localDescription?.sdp ?? "";
        }
        const result = await startHireCallAction(requestId, offer);
        if (stale()) {
          if (result.ok) void endHireCallAction(result.callId);
          return;
        }
        if (!result.ok) return teardown(result.error);
        callIdRef.current = result.callId;
        const v = viewRef.current;
        if (v.kind === "call") show({ ...v, callId: result.callId, phase: "ringing" });
        unwatchRef.current = watchCall(result.callId, true);
        ringTimerRef.current = window.setTimeout(
          () => fail("No answer.", "timeout"),
          RING_SECONDS * 1000,
        );
      })();
    },
    [show, teardown, createPeer, watchCall, fail, callServers, transport],
  );

  const stopWatchingIncoming = () => {
    unwatchIncomingRef.current?.();
    unwatchIncomingRef.current = null;
  };

  const accept = useCallback(() => {
    const v = viewRef.current;
    if (v.kind !== "incoming") return;
    stopWatchingIncoming();
    const attempt = ++attemptRef.current;
    const stale = () => attempt !== attemptRef.current;
    callIdRef.current = v.callId;
    show({
      kind: "call",
      callId: v.callId,
      requestId: v.requestId,
      peer: v.peer,
      iCalled: false,
      phase: "connecting",
      startedAt: null,
    });
    void (async () => {
      const supabase = createSupabaseBrowserClient();
      const { data: row } = await supabase
        .from("hire_calls")
        .select("status, offer")
        .eq("id", v.callId)
        .maybeSingle();
      if (stale()) return;
      if (!row || row.status !== "ringing" || !row.offer)
        return teardown("This call has already ended.");
      const viaLiveKit = row.offer === LIVEKIT_SIGNAL;
      const servers = viaLiveKit ? null : callServers();
      let media: MediaStream;
      try {
        media = await getCallMedia();
      } catch (error) {
        // Tell the caller it failed on this side; it was not a refusal.
        if (!stale()) fail(mediaErrorMessage(error), "media");
        return;
      }
      if (stale()) return stopStream(media);
      localRef.current = media;
      setLocalStream(media);
      setCamOn(media.getVideoTracks().length > 0);
      if (!servers) {
        unwatchRef.current = watchCall(v.callId, false);
        const answered = await answerHireCallAction(v.callId, LIVEKIT_SIGNAL);
        if (stale()) return;
        if (!answered.ok) return teardown(answered.error);
        startConnectTimer(LIVEKIT_FAILED_MESSAGE);
        await joinRoom(v.callId);
        return;
      }
      const list = await servers;
      if (stale()) return;
      const pc = createPeer(list);
      try {
        await pc.setRemoteDescription({ type: "offer", sdp: row.offer as string });
        attachMedia(pc, media);
        await pc.setLocalDescription(await pc.createAnswer());
        await waitForIceGathering(pc);
      } catch {
        if (!stale()) fail("The call could not be set up.");
        return;
      }
      if (stale()) return;
      unwatchRef.current = watchCall(v.callId, false);
      const result = await answerHireCallAction(v.callId, pc.localDescription?.sdp ?? "");
      if (stale()) return;
      if (!result.ok) return teardown(result.error);
      if (pc.connectionState !== "connected") startConnectTimer(CONNECT_FAILED_MESSAGE);
    })();
  }, [show, teardown, fail, createPeer, watchCall, callServers, joinRoom, startConnectTimer]);

  const decline = useCallback(() => {
    const v = viewRef.current;
    if (v.kind !== "incoming") return;
    stopWatchingIncoming();
    show({ kind: "idle" });
    void endHireCallAction(v.callId);
  }, [show]);

  const hangUp = useCallback(() => {
    const v = viewRef.current;
    if (v.kind !== "call") return;
    fail(v.phase === "live" || v.phase === "reconnecting" ? "Call ended." : "Call cancelled.");
  }, [fail]);

  /** Shows an incoming call, unless this person is already busy. */
  const onIncoming = useCallback(
    async (row: { id: string; status: string; created_at: string }) => {
      if (row.status !== "ringing") return;
      // Generous: tolerates clock differences; the server refuses late answers anyway.
      if (Date.now() - Date.parse(row.created_at) > 5 * 60 * 1000) return;
      const v = viewRef.current;
      // Already showing this call, or already accepting it (a catch-up can
      // still see it ringing for a moment after Accept): never decline it.
      if ((v.kind === "incoming" || v.kind === "call") && v.callId === row.id) return;
      if (v.kind === "call" || v.kind === "incoming") {
        void endHireCallAction(row.id);
        return;
      }
      const info = await incomingHireCallAction(row.id);
      if (!info.ok) return;
      const now = viewRef.current.kind;
      if (now === "call" || now === "incoming") return;
      clearTimer(endedTimerRef);
      show({
        kind: "incoming",
        callId: row.id,
        requestId: info.requestId,
        title: info.title,
        peer: info.caller,
      });
      // Hide the card when the caller gives up, or after the ring time.
      const supabase = createSupabaseBrowserClient();
      const stillRinging = async () => {
        const { data } = await supabase
          .from("hire_calls")
          .select("status")
          .eq("id", row.id)
          .maybeSingle();
        const cur = viewRef.current;
        if (cur.kind === "incoming" && cur.callId === row.id && data?.status !== "ringing") {
          stopWatchingIncoming();
          show({ kind: "ended", message: "Missed call." });
          endedTimerRef.current = window.setTimeout(() => {
            if (viewRef.current.kind === "ended") show({ kind: "idle" });
          }, 3500);
        }
      };
      stopWatchingIncoming();
      const poll = window.setInterval(() => void stillRinging(), POLL_MS);
      const expire = window.setTimeout(
        () => {
          const cur = viewRef.current;
          if (cur.kind === "incoming" && cur.callId === row.id) {
            stopWatchingIncoming();
            // Close it in the database too, in case the caller's tab is gone.
            void endHireCallAction(row.id, "timeout");
            show({ kind: "ended", message: "Missed call." });
            endedTimerRef.current = window.setTimeout(() => {
              if (viewRef.current.kind === "ended") show({ kind: "idle" });
            }, 3500);
          }
        },
        (RING_SECONDS + 5) * 1000,
      );
      unwatchIncomingRef.current = () => {
        window.clearInterval(poll);
        window.clearTimeout(expire);
      };
    },
    [show],
  );

  // Listen for calls to me on every signed-in page.
  useEffect(() => {
    if (!available || !meId) return;
    const supabase = createSupabaseBrowserClient();
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let cancelled = false;
    const catchUp = async () => {
      if (cancelled || document.visibilityState === "hidden") return;
      const { data } = await supabase
        .from("hire_calls")
        .select("id, status, created_at")
        .eq("callee_id", meId)
        .eq("status", "ringing")
        .order("created_at", { ascending: false })
        .limit(1);
      const row = data?.[0];
      if (!cancelled && row) await onIncoming(row);
    };
    const onVisible = () => void catchUp();
    document.addEventListener("visibilitychange", onVisible);
    void (async () => {
      const { data } = await supabase.auth.getSession();
      if (cancelled) return;
      if (data.session) await supabase.realtime.setAuth(data.session.access_token);
      if (cancelled) return;
      channel = supabase
        .channel(`hire_calls_in:${meId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "hire_calls",
            filter: `callee_id=eq.${meId}`,
          },
          (payload) =>
            void onIncoming(payload.new as { id: string; status: string; created_at: string }),
        )
        .subscribe((status) => {
          if (status === "SUBSCRIBED") void catchUp();
        });
    })();
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      if (channel) void supabase.removeChannel(channel);
    };
  }, [available, meId, onIncoming]);

  // Closing or leaving the tab ends a call in progress. A server action would
  // be cancelled as the page goes away; a beacon is delivered anyway.
  useEffect(() => {
    const onPageHide = () => {
      const id = callIdRef.current;
      if (!id) return;
      const body = new Blob([JSON.stringify({ callId: id })], { type: "application/json" });
      if (!navigator.sendBeacon?.("/api/hire-calls/end", body)) void endHireCallAction(id);
    };
    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, []);

  // Signing out, or another person signing in on this browser, ends any call
  // and closes an incoming call card.
  const meRef = useRef(meId);
  useEffect(() => {
    const before = meRef.current;
    meRef.current = meId;
    // Nobody was signed in before, so there is no call to end (and no state to
    // reset, which would redraw parts of the page still streaming in).
    if (before === meId || before === null) return;
    const id = callIdRef.current;
    unwatchIncomingRef.current?.();
    unwatchIncomingRef.current = null;
    teardown();
    if (id) void endHireCallAction(id);
  }, [meId, teardown]);

  // The page itself going away (the provider unmounting) ends any call too.
  useEffect(
    () => () => {
      unwatchIncomingRef.current?.();
      const id = callIdRef.current;
      unwatchRef.current?.();
      pcRef.current?.close();
      roomRef.current?.leave();
      stopStream(localRef.current);
      if (id) void endHireCallAction(id);
    },
    [],
  );

  useRingtone(view.kind === "incoming");

  const toggleMic = () => {
    const next = !micOn;
    localRef.current?.getAudioTracks().forEach((t) => (t.enabled = next));
    setMicOn(next);
  };
  const toggleCam = () => {
    const next = !camOn;
    localRef.current?.getVideoTracks().forEach((t) => (t.enabled = next));
    setCamOn(next);
  };

  // Call buttons read this through the store (see createCallStore).
  const canStart = available && meId !== null;
  const busy = view.kind === "call" || view.kind === "incoming";
  const [store] = useState(createCallStore);
  useEffect(() => {
    store.set({ available: canStart, busy, startCall });
  }, [store, canStart, busy, startCall]);

  return (
    <CallContext.Provider value={store}>
      {children}
      {view.kind === "incoming" ? (
        <IncomingCallCard
          peer={view.peer}
          title={view.title}
          onAccept={accept}
          onDecline={decline}
        />
      ) : null}
      {view.kind === "call" && minimised ? (
        <CallMini
          view={view}
          localStream={localStream}
          remoteStream={remoteStream}
          micOn={micOn}
          onToggleMic={toggleMic}
          onHangUp={hangUp}
          onExpand={() => setMinimised(false)}
        />
      ) : null}
      {view.kind === "call" && !minimised ? (
        <CallScreen
          view={view}
          localStream={localStream}
          remoteStream={remoteStream}
          micOn={micOn}
          camOn={camOn}
          hasCamera={Boolean(localStream?.getVideoTracks().length)}
          relayed={relayed}
          onToggleMic={toggleMic}
          onToggleCam={toggleCam}
          onHangUp={hangUp}
          onMinimise={() => setMinimised(true)}
        />
      ) : null}
      {view.kind === "ended" ? <CallEndedToast message={view.message} /> : null}
    </CallContext.Provider>
  );
}
