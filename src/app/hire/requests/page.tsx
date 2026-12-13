import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MessageSquare, MessagesSquare, Phone, Send } from "lucide-react";
import { CallButton } from "@/components/calls/call-button";
import { ReviewForm } from "@/components/portfolio/portfolio-forms";
import { EmptyState } from "@/components/states/empty-state";
import { ActionButton } from "@/components/teams/action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { initials } from "@/lib/validation/community";
import { hireRequestStepAction } from "@/server/actions/portfolio";
import { listMyRequests, type HireRequestView } from "@/server/portfolio";

export const metadata: Metadata = { title: "Invitations & chats" };

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const pastText = { declined: "Declined", withdrawn: "Withdrawn", completed: "Finished" } as const;

function Person({ r }: { r: HireRequestView }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary font-display font-semibold text-primary-foreground"
      >
        {initials(r.other.name)}
      </span>
      <div className="min-w-0">
        <p className="truncate font-semibold">
          {r.other.username ? (
            <Link href={`/hire/talent/${r.other.username}`} className="m-link">
              {r.other.name}
            </Link>
          ) : (
            r.other.name
          )}
        </p>
        <p className="truncate text-sm text-muted-foreground">
          {r.title} · {dateFmt.format(new Date(r.created_at))}
        </p>
      </div>
    </div>
  );
}

export default async function InvitationsPage() {
  const sent = (await listMyRequests()).filter((r) => r.role === "client");
  const talking = sent.filter((r) => r.status === "accepted");
  const waiting = sent.filter((r) => r.status === "pending");
  const past = sent.filter((r) => r.status !== "accepted" && r.status !== "pending");

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-2">
        <h1 className="m-enter text-3xl font-bold sm:text-4xl">Invitations & chats</h1>
        <p
          className="m-enter max-w-2xl text-muted-foreground"
          style={{ "--d": 1 } as React.CSSProperties}
        >
          When someone accepts your invitation, you can message and video call them here and see the
          contact details they shared with you.
        </p>
      </header>

      {sent.length === 0 ? (
        <EmptyState
          icon={<Send className="size-5" aria-hidden="true" />}
          title="No invitations yet"
          description="Find someone in Discover talent and invite them from their profile."
          action={
            <Button asChild>
              <Link href="/hire">Discover talent</Link>
            </Button>
          }
        />
      ) : null}

      {talking.length ? (
        <section aria-labelledby="talking-title" className="flex flex-col gap-4">
          <h2 id="talking-title" className="flex items-center gap-2 text-xl font-semibold">
            <MessagesSquare className="size-5 text-primary" aria-hidden="true" /> Talking now
          </h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {talking.map((r) => (
              <li
                key={r.id}
                className="m-enter flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <Person r={r} />
                  <Badge variant="success">Accepted</Badge>
                </div>
                {r.contact ? (
                  <div className="flex flex-col gap-1 rounded-xl bg-muted p-3 text-sm">
                    <a
                      href={`mailto:${r.contact.email}`}
                      className="m-link inline-flex w-fit items-center gap-1.5"
                    >
                      <Mail className="size-4" aria-hidden="true" /> {r.contact.email}
                    </a>
                    {r.contact.phone ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="size-4" aria-hidden="true" /> {r.contact.phone}
                      </span>
                    ) : null}
                  </div>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <Button asChild size="sm">
                    <Link href={`/hire/requests/${r.id}`}>
                      <MessageSquare aria-hidden="true" /> Message
                    </Link>
                  </Button>
                  <CallButton
                    requestId={r.id}
                    size="sm"
                    variant="outline"
                    peer={{
                      name: r.other.name,
                      username: r.other.username ?? "",
                      hasAvatar: r.other.hasAvatar,
                    }}
                  />
                  <ActionButton
                    action={hireRequestStepAction}
                    fields={{ requestId: r.id, step: "complete" }}
                    variant="ghost"
                    confirm="Mark this job as finished? Messages and calls close, and you can leave a review."
                    pendingLabel="Saving…"
                  >
                    Mark job finished
                  </ActionButton>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {waiting.length ? (
        <section aria-labelledby="waiting-title" className="flex flex-col gap-4">
          <h2 id="waiting-title" className="flex items-center gap-2 text-xl font-semibold">
            <Clock className="size-5 text-muted-foreground" aria-hidden="true" /> Waiting for an
            answer
          </h2>
          <ul className="flex flex-col gap-3">
            {waiting.map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4"
              >
                <Person r={r} />
                <ActionButton
                  action={hireRequestStepAction}
                  fields={{ requestId: r.id, step: "withdraw" }}
                  variant="outline"
                  confirm="Withdraw this invitation?"
                  pendingLabel="Saving…"
                >
                  Withdraw
                </ActionButton>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {past.length ? (
        <section aria-labelledby="past-title" className="flex flex-col gap-4">
          <h2 id="past-title" className="text-xl font-semibold">
            Past
          </h2>
          <ul className="flex flex-col gap-3">
            {past.map((r) => (
              <li
                key={r.id}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Person r={r} />
                  <span className="flex items-center gap-2">
                    <Badge variant="outline">
                      {pastText[r.status as keyof typeof pastText] ?? r.status}
                    </Badge>
                    {r.status === "completed" ? (
                      <Button asChild size="sm" variant="ghost">
                        <Link href={`/hire/requests/${r.id}`}>Read conversation</Link>
                      </Button>
                    ) : null}
                  </span>
                </div>
                {r.status === "completed" && !r.review ? <ReviewForm requestId={r.id} /> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
