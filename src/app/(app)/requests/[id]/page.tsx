import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { HireConversationView } from "@/components/calls/hire-conversation";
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
  return <HireConversationView convo={convo} backHref="/requests" backLabel="Hire requests" />;
}
