import type { Metadata } from "next";
import Link from "next/link";
import { Inbox, Mail, MessageSquare, Phone, Send } from "lucide-react";
import { CallButton } from "@/components/calls/call-button";
import { PageHeader } from "@/components/app/page-header";
import { ReplyForm, ReportButton, ReviewForm } from "@/components/portfolio/portfolio-forms";
import { Stars } from "@/components/portfolio/stars";
import { EmptyState } from "@/components/states/empty-state";
import { ActionButton } from "@/components/teams/action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireOnboardedUser } from "@/server/auth";
import { blockAction, hireRequestStepAction } from "@/server/actions/portfolio";
import { listMyRequests, type HireRequestView, type RequestStatus } from "@/server/portfolio";

export const metadata: Metadata = { title: "Hire requests" };

const statusText: Record<RequestStatus, string> = {
  pending: "Waiting for an answer",
  accepted: "Accepted",
  declined: "Declined",
  withdrawn: "Withdrawn",
  completed: "Finished",
};
const statusVariant: Record<RequestStatus, "warning" | "success" | "outline" | "secondary"> = {
  pending: "warning",
  accepted: "success",
  declined: "outline",
  withdrawn: "outline",
  completed: "secondary",
};
const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function Step({
  id,
  step,
  label,
  confirm,
}: {
  id: string;
  step: string;
  label: string;
  confirm?: string;
}) {
  return (
    <ActionButton
      action={hireRequestStepAction}
      fields={{ requestId: id, step }}
      variant={step === "accept" ? "default" : "outline"}
      confirm={confirm}
      pendingLabel="Saving…"
    >
      {label}
    </ActionButton>
  );
}

function RequestCard({ r }: { r: HireRequestView }) {
  const open = r.status === "accepted";
  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold break-words">{r.title}</p>
          <p className="text-sm text-muted-foreground">
            {r.role === "client" ? "To " : "From "}
            {r.role === "client" && r.other.username ? (
              <Link href={`/u/${r.other.username}`} className="m-link text-foreground">
                {r.other.name}
              </Link>
            ) : (
              <span className="text-foreground">{r.other.name}</span>
            )}{" "}
            · {dateFmt.format(new Date(r.created_at))}
          </p>
        </div>
        <Badge variant={statusVariant[r.status]}>{statusText[r.status]}</Badge>
      </div>
      <p className="text-sm whitespace-pre-line">{r.message}</p>

      {r.role === "client" && r.contact ? (
        <div className="flex flex-col gap-1 rounded-lg border border-success/30 bg-success/5 p-3 text-sm">
          <p className="font-medium">Contact details, shared with you only</p>
          <a
            href={`mailto:${r.contact.email}`}
            className="m-link inline-flex items-center gap-1.5 text-primary"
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
      {r.role === "learner" && open ? (
        <p className="text-sm text-muted-foreground">
          You accepted: they can now see your contact details.
        </p>
      ) : null}

      {open || r.status === "completed" ? (
        <div className="flex flex-wrap gap-2 rounded-xl border border-primary/20 bg-accent/60 p-3">
          <Button asChild variant={open ? "default" : "outline"} size="sm">
            <Link href={`/requests/${r.id}`}>
              <MessageSquare aria-hidden="true" />
              {open ? "Message" : "Read conversation"}
            </Link>
          </Button>
          {open ? (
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
          ) : null}
          {open ? (
            <p className="basis-full text-xs text-accent-foreground">
              Talk here on the site: messages and video calls stay between the two of you.
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {r.role === "learner" && r.status === "pending" ? (
          <>
            <Step id={r.id} step="accept" label="Accept and share contact details" />
            <Step id={r.id} step="decline" label="Decline" />
          </>
        ) : null}
        {r.role === "client" && r.status === "pending" ? (
          <Step
            id={r.id}
            step="withdraw"
            label="Withdraw request"
            confirm="Withdraw this request?"
          />
        ) : null}
        {open ? (
          <Step
            id={r.id}
            step="complete"
            label="Mark job finished"
            confirm="Mark this job as finished?"
          />
        ) : null}
      </div>

      {r.review ? (
        <div className="flex flex-col gap-2 rounded-lg border border-border p-3 text-sm">
          <p className="flex items-center gap-2">
            <Stars value={r.review.rating} />
            {r.review.hidden ? <Badge variant="outline">Hidden by a moderator</Badge> : null}
          </p>
          {r.review.comment ? <p className="whitespace-pre-line">{r.review.comment}</p> : null}
          {r.review.reply ? (
            <p className="border-l-2 border-primary/40 pl-3 text-muted-foreground">
              Reply: {r.review.reply}
            </p>
          ) : r.role === "learner" ? (
            <ReplyForm reviewId={r.review.id} />
          ) : null}
        </div>
      ) : r.role === "client" && r.status === "completed" ? (
        <ReviewForm requestId={r.id} />
      ) : null}

      <div className="flex flex-wrap items-start gap-2 border-t border-border pt-3">
        <ReportButton kind="request" targetId={r.id} label="Report" />
        {r.other.username ? (
          <ActionButton
            action={blockAction}
            fields={{ username: r.other.username }}
            variant="ghost"
            confirm={`Block ${r.other.name}? Open requests end and shared contact details are hidden again.`}
            pendingLabel="Blocking…"
          >
            Block
          </ActionButton>
        ) : null}
      </div>
    </li>
  );
}

export default async function RequestsPage() {
  const { profile } = await requireOnboardedUser("/requests");
  const all = await listMyRequests();
  const received = all.filter((r) => r.role === "learner");
  const sent = all.filter((r) => r.role === "client");
  const client = profile.account_type === "client";

  return (
    <>
      <PageHeader
        title="Hire requests"
        description="Once a learner accepts a request, the two of you can message and video call here. Contact details are shared only with that client. No payments happen on this site."
      />
      <div className="flex flex-col gap-10">
        {client ? (
          <section aria-labelledby="sent-title" className="flex flex-col gap-4">
            <h2 id="sent-title" className="text-lg font-semibold">
              Requests you sent
            </h2>
            {sent.length ? (
              <ul className="flex flex-col gap-4">
                {sent.map((r) => (
                  <RequestCard key={r.id} r={r} />
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={<Send className="size-5" aria-hidden="true" />}
                title="No requests sent yet"
                description="Find someone in Find talent and send a request from their portfolio."
              />
            )}
          </section>
        ) : (
          <section aria-labelledby="received-title" className="flex flex-col gap-4">
            <h2 id="received-title" className="text-lg font-semibold">
              Requests you received
            </h2>
            {received.length ? (
              <ul className="flex flex-col gap-4">
                {received.map((r) => (
                  <RequestCard key={r.id} r={r} />
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={<Inbox className="size-5" aria-hidden="true" />}
                title="No requests yet"
                description="Switch your portfolio on so clients can find you."
              />
            )}
          </section>
        )}
      </div>
    </>
  );
}
