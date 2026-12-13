"use client";

import { Video } from "lucide-react";
import { useCalls } from "@/components/calls/call-provider";
import { Button } from "@/components/ui/button";
import type { CallPeer } from "@/server/actions/hire-chat";

/** Starts a video call with the other side of an accepted hire request. */
export function CallButton({
  requestId,
  peer,
  variant = "default",
  size = "default",
}: {
  requestId: string;
  peer: CallPeer;
  variant?: "default" | "outline";
  size?: "default" | "sm";
}) {
  const { available, busy, startCall } = useCalls();
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={!available || busy}
      title={available ? undefined : "Video calls need a recent browser with a camera."}
      onClick={() => startCall(requestId, peer)}
    >
      <Video aria-hidden="true" /> Video call
    </Button>
  );
}
