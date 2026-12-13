import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { HireConversationView } from "@/components/calls/hire-conversation";
import { getHireConversation } from "@/server/hire-chat";

export const metadata: Metadata = { title: "Conversation" };

const isUuid = (v: string) => z.uuid().safeParse(v).success;

export default async function PortalConversationPage({ params }: PageProps<"/hire/requests/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const convo = await getHireConversation(id);
  if (!convo) notFound();
  return (
    <HireConversationView
      convo={convo}
      backHref="/hire/requests"
      backLabel="Invitations & chats"
      portfolioHref={convo.other.username ? `/hire/talent/${convo.other.username}` : undefined}
    />
  );
}
