import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/community/avatar";
import { DirectChat } from "@/components/community/community-forms";
import { ActionButton } from "@/components/teams/action-button";
import { requireOnboardedUser } from "@/server/auth";
import { connectionStepAction } from "@/server/actions/community";
import { getConversation } from "@/server/community";
import { z } from "zod";

const uuid = (v: string) => z.uuid().safeParse(v).success;

export const metadata: Metadata = { title: "Conversation" };

export default async function ConversationPage({ params }: PageProps<"/messages/[id]">) {
  const { id } = await params;
  await requireOnboardedUser(`/messages/${id}`);
  if (!uuid(id)) notFound();
  const convo = await getConversation(id);
  if (!convo || convo.connection.status !== "accepted") notFound();
  const c = convo.connection;
  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/messages" className="m-link hover:text-foreground">
          Messages
        </Link>
      </nav>
      <header className="flex flex-wrap items-center gap-3">
        <Avatar
          username={c.other_username}
          name={c.other_name}
          hasAvatar={c.other_has_avatar}
          size="md"
        />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold tracking-tight">{c.other_name}</h1>
          <Link href={`/people/${c.other_username}`} className="m-link text-sm text-primary">
            View profile
          </Link>
        </div>
        <ActionButton
          action={connectionStepAction}
          fields={{ connectionId: c.id, step: "remove" }}
          variant="ghost"
          confirm={`End your connection with ${c.other_name}? The conversation is deleted for both of you.`}
          pendingLabel="Ending…"
        >
          End connection
        </ActionButton>
      </header>
      <DirectChat
        connectionId={c.id}
        meId={convo.meId}
        otherName={c.other_name}
        initial={convo.messages}
        disabled={c.blocked ? "One of you has blocked the other, so messages are off." : undefined}
      />
    </div>
  );
}
