import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { z } from "zod";
import { CallButton } from "@/components/calls/call-button";
import { HireChat } from "@/components/calls/hire-chat";
import { Avatar } from "@/components/community/avatar";
import { Badge } from "@/components/ui/badge";
import { requireOnboardedUser } from "@/server/auth";
import { getHireConversation } from "@/server/hire-chat";

export const metadata: Metadata = { title: "Conversation" };

const isUuid = (v: string) => z.uuid().safeParse(v).success;

export default async function HireConversationPage({ params }: PageProps<"/requests/[id]">) {
  const { id } = await params;
  await requireOnboardedUser(`/requests/${id}`);
  if (!isUuid(id)) notFound();
  const convo = await getHireConversation(id);
  if (!convo) notFound();
  const { request, other } = convo;
  const open = request.status === "accepted" && !convo.blocked;
  const peer = { name: other.name, username: other.username ?? "", hasAvatar: other.hasAvatar };

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/requests" className="m-link hover:text-foreground">
          Hire requests
        </Link>
      </nav>

      <header className="m-enter flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-5">
        <Avatar username={peer.username} name={other.name} hasAvatar={other.hasAvatar} size="md" />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold tracking-tight break-words">{other.name}</h1>
          <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span className="break-words">{request.title}</span>
            <Badge variant={request.status === "accepted" ? "success" : "secondary"}>
              {request.status === "accepted" ? "Accepted" : "Finished"}
            </Badge>
          </p>
          {request.role === "client" && other.username ? (
            <Link href={`/u/${other.username}`} className="m-link text-sm text-primary">
              View portfolio
            </Link>
          ) : null}
        </div>
        {open ? <CallButton requestId={request.id} peer={peer} /> : null}
      </header>

      <HireChat
        requestId={request.id}
        meId={convo.meId}
        otherName={other.name}
        initial={convo.messages}
        disabled={
          convo.blocked
            ? "One of you has blocked the other, so messages and calls are off."
            : request.status !== "accepted"
              ? "This job is finished. The conversation stays here to read, but new messages and calls are off."
              : undefined
        }
      />

      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <span>
          Only you and {other.name} can read this conversation. Video calls connect your two devices
          directly and are never recorded, so each device learns the other&apos;s network address.
          Never share passwords or payment details here.
        </span>
      </p>
    </div>
  );
}
