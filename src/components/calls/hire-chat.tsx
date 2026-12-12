"use client";

import { ChatThread, type Message } from "@/components/chat/chat-thread";
import { sendHireMessageAction } from "@/server/actions/hire-chat";

/** The conversation between a client and a learner on one hire request. */
export function HireChat({
  requestId,
  meId,
  otherName,
  initial,
  disabled,
}: {
  requestId: string;
  meId: string;
  otherName: string;
  initial: Message[];
  disabled?: string;
}) {
  return (
    <ChatThread
      table="hire_messages"
      scopeColumn="request_id"
      scopeId={requestId}
      send={(body) => sendHireMessageAction(requestId, body)}
      meId={meId}
      otherName={otherName}
      initial={initial}
      disabled={disabled}
    />
  );
}
