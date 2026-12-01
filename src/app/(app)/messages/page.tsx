import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquare, UserPlus } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Avatar } from "@/components/community/avatar";
import { EmptyState } from "@/components/states/empty-state";
import { ActionButton } from "@/components/teams/action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireOnboardedUser } from "@/server/auth";
import { connectionStepAction } from "@/server/actions/community";
import { listConnections } from "@/server/community";

export const metadata: Metadata = { title: "Messages" };

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

export default async function MessagesPage() {
  await requireOnboardedUser("/messages");
  const all = await listConnections();
  const incoming = all.filter((c) => c.status === "pending" && !c.sent_by_me);
  const outgoing = all.filter((c) => c.status === "pending" && c.sent_by_me);
  const connected = all.filter((c) => c.status === "accepted");

  return (
    <>
      <PageHeader
        title="Messages"
        description="Talk to the people you are connected with. Messages stay on this site and your email is never shared."
      />
      <div className="flex flex-col gap-10">
        {incoming.length ? (
          <section aria-labelledby="incoming-title" className="flex flex-col gap-3">
            <h2 id="incoming-title" className="text-lg font-semibold">
              Connection requests
            </h2>
            <ul className="flex flex-col gap-3">
              {incoming.map((c) => (
                <li
                  key={c.id}
                  className="flex flex-col gap-3 rounded-xl border border-primary/30 bg-accent/40 p-4 sm:flex-row sm:items-center"
                >
                  <Link
                    href={`/people/${c.other_username}`}
                    className="m-link flex min-w-0 flex-1 items-center gap-3"
                  >
                    <Avatar
                      username={c.other_username}
                      name={c.other_name}
                      hasAvatar={c.other_has_avatar}
                      size="md"
                    />
                    <span className="min-w-0">
                      <span className="block font-medium">{c.other_name}</span>
                      {c.note ? (
                        <span className="block text-sm text-muted-foreground">“{c.note}”</span>
                      ) : null}
                    </span>
                  </Link>
                  <span className="flex gap-2">
                    <ActionButton
                      action={connectionStepAction}
                      fields={{ connectionId: c.id, step: "accept" }}
                      variant="default"
                      aria-label={`Accept ${c.other_name}`}
                      pendingLabel="Saving…"
                    >
                      Accept
                    </ActionButton>
                    <ActionButton
                      action={connectionStepAction}
                      fields={{ connectionId: c.id, step: "decline" }}
                      aria-label={`Decline ${c.other_name}`}
                      pendingLabel="Saving…"
                    >
                      Decline
                    </ActionButton>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section aria-labelledby="conversations-title" className="flex flex-col gap-3">
          <h2 id="conversations-title" className="text-lg font-semibold">
            Conversations
          </h2>
          {connected.length === 0 ? (
            <EmptyState
              icon={<MessageSquare className="size-5" aria-hidden="true" />}
              title="No conversations yet"
              description="Find people in Community and send a connection request. You can message once they accept."
              action={
                <Button asChild variant="outline">
                  <Link href="/community">Open Community</Link>
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
              {connected.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/messages/${c.id}`}
                    className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-accent/60 focus-visible:bg-accent focus-visible:outline-none"
                  >
                    <Avatar
                      username={c.other_username}
                      name={c.other_name}
                      hasAvatar={c.other_has_avatar}
                      size="md"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{c.other_name}</span>
                      <span className="block text-sm text-muted-foreground">
                        {c.last_message_at
                          ? `Last message ${fmt.format(new Date(c.last_message_at))}`
                          : "Connected. Say hello."}
                      </span>
                    </span>
                    {c.unread ? <Badge>New</Badge> : null}
                    {c.blocked ? <Badge variant="outline">Blocked</Badge> : null}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {outgoing.length ? (
          <section aria-labelledby="outgoing-title" className="flex flex-col gap-3">
            <h2 id="outgoing-title" className="text-lg font-semibold">
              Requests you sent
            </h2>
            <ul className="flex flex-col gap-2">
              {outgoing.map((c) => (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3"
                >
                  <span className="flex items-center gap-2">
                    <UserPlus className="size-4 text-muted-foreground" aria-hidden="true" />
                    Waiting for <span className="font-medium">{c.other_name}</span>
                  </span>
                  <ActionButton
                    action={connectionStepAction}
                    fields={{ connectionId: c.id, step: "remove" }}
                    variant="ghost"
                    confirm="Withdraw this request?"
                    aria-label={`Withdraw request to ${c.other_name}`}
                    pendingLabel="Saving…"
                  >
                    Withdraw
                  </ActionButton>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </>
  );
}
