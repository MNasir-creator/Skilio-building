/**
 * Browser helpers for one-to-one video calls (WebRTC). Video and audio go
 * straight between the two browsers; our server only relays the offer and
 * answer. Offers are sent complete (all network candidates gathered first),
 * so each call needs just two small messages.
 */

/** Waits until the browser has gathered its network candidates, or `ms` passes. */
export function waitForIceGathering(pc: RTCPeerConnection, ms = 3500): Promise<void> {
  if (pc.iceGatheringState === "complete") return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      window.clearTimeout(timer);
      pc.removeEventListener("icegatheringstatechange", check);
      resolve();
    };
    const check = () => {
      if (pc.iceGatheringState === "complete") done();
    };
    const timer = window.setTimeout(done, ms);
    pc.addEventListener("icegatheringstatechange", check);
  });
}

/** Camera and microphone; falls back to microphone only when there is no camera. */
export async function getCallMedia(): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error("unsupported");
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
      audio: { echoCancellation: true, noiseSuppression: true },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "NotFoundError") {
      return navigator.mediaDevices.getUserMedia({ audio: true });
    }
    throw error;
  }
}

/** A plain-language reason why the camera or microphone could not start. */
export function mediaErrorMessage(error: unknown): string {
  const name = error instanceof DOMException ? error.name : (error as Error)?.message;
  switch (name) {
    case "NotAllowedError":
    case "SecurityError":
      return "Allow camera and microphone for this site in your browser, then try again.";
    case "NotFoundError":
      return "No camera or microphone was found on this device.";
    case "NotReadableError":
    case "AbortError":
      return "Your camera or microphone is busy in another app. Close it and try again.";
    case "unsupported":
      return "This browser cannot make video calls. Try a recent Chrome, Edge, Firefox or Safari.";
    default:
      return "Your camera or microphone could not start.";
  }
}

/** 0:07, 12:45, 1:02:03 */
export function formatCallDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

export type CallEndStatus = "ended" | "declined" | "missed" | "failed";

/** What the person sees when a call stops. */
export function callEndMessage(status: CallEndStatus, iCalled: boolean): string {
  if (status === "declined") return iCalled ? "They declined the call." : "Call declined.";
  if (status === "missed") return iCalled ? "No answer." : "Missed call.";
  if (status === "failed")
    return iCalled
      ? "They could not join: their camera or microphone did not start."
      : "The call could not start on this device.";
  return "Call ended.";
}

/** Stops the camera and microphone. */
export function stopStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((t) => t.stop());
}
