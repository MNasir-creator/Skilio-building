"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Flag, LoaderCircle, Star, Upload } from "lucide-react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import {
  JOB_STATUSES,
  MAX_FILE_BYTES,
  REPORT_REASONS,
  jobStatusLabel,
  reportReasonLabel,
  visibilityLabel,
  type JobStatus,
  type Visibility,
} from "@/lib/validation/portfolio";
import {
  addItemAction,
  addQualificationAction,
  finishUploadAction,
  leaveReviewAction,
  replyToReviewAction,
  reportAction,
  saveCompanyAction,
  saveContactAction,
  savePortfolioAction,
  sendHireRequestAction,
  startUploadAction,
} from "@/server/actions/portfolio";

function VisibilitySelect({
  id,
  name,
  label,
  value,
}: {
  id: string;
  name: string;
  label: string;
  value: string;
}) {
  return (
    <Field id={id} label={label}>
      {(p) => (
        <Select {...p} name={name} defaultValue={value}>
          {(Object.keys(visibilityLabel) as Visibility[]).map((v) => (
            <option key={v} value={v}>
              {visibilityLabel[v]}
            </option>
          ))}
        </Select>
      )}
    </Field>
  );
}

export function PortfolioSettingsForm({
  initial,
  canPublish,
}: {
  initial: {
    isPublic: boolean;
    headline: string;
    about: string;
    city: string;
    country: string;
    locationVisibility: Visibility;
    jobStatus: JobStatus | null;
    jobStatusVisibility: Visibility;
    qualificationsVisibility: Visibility;
  };
  canPublish: boolean;
}) {
  const [state, action] = useActionState(savePortfolioAction, initialFormState);
  const v = state.values;
  const str = (k: keyof typeof initial) => v?.[k] ?? String(initial[k] ?? "");
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      <label
        className={cn(
          "flex items-start gap-3 rounded-xl border p-4",
          canPublish ? "border-border" : "border-dashed border-border opacity-70",
        )}
      >
        <input
          type="checkbox"
          name="isPublic"
          defaultChecked={v ? v.isPublic === "on" : initial.isPublic}
          disabled={!canPublish}
          className="mt-1 size-4 accent-primary"
        />
        <span className="flex flex-col gap-1">
          <span className="font-medium">Show my portfolio to clients</span>
          <span className="text-sm text-muted-foreground">
            {canPublish
              ? "When on, clients can find you in search and open your page. Your email and phone stay hidden until you accept a request."
              : "Portfolios are for adult learner accounts. Yours stays private."}
          </span>
        </span>
      </label>
      <Field
        id="p-headline"
        label="Headline"
        hint="For example: Data analyst, Python and Pandas"
        error={state.fields?.headline}
      >
        {(p) => <Input {...p} name="headline" maxLength={120} defaultValue={str("headline")} />}
      </Field>
      <Field id="p-about" label="About you" error={state.fields?.about}>
        {(p) => (
          <Textarea {...p} name="about" rows={5} maxLength={3000} defaultValue={str("about")} />
        )}
      </Field>

      <fieldset className="grid gap-4 rounded-xl border border-border p-4 sm:grid-cols-2">
        <legend className="px-1 text-sm font-medium">Job status</legend>
        <Field id="p-job" label="Current status" error={state.fields?.jobStatus}>
          {(p) => (
            <Select {...p} name="jobStatus" defaultValue={str("jobStatus")}>
              <option value="">Not shown</option>
              {JOB_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {jobStatusLabel[s]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <VisibilitySelect
          id="p-job-vis"
          name="jobStatusVisibility"
          label="Who sees it"
          value={str("jobStatusVisibility")}
        />
      </fieldset>

      <fieldset className="grid gap-4 rounded-xl border border-border p-4 sm:grid-cols-2">
        <legend className="px-1 text-sm font-medium">Location (city and country only)</legend>
        <Field id="p-city" label="City" error={state.fields?.city}>
          {(p) => <Input {...p} name="city" maxLength={60} defaultValue={str("city")} />}
        </Field>
        <Field id="p-country" label="Country" error={state.fields?.country}>
          {(p) => <Input {...p} name="country" maxLength={60} defaultValue={str("country")} />}
        </Field>
        <VisibilitySelect
          id="p-loc-vis"
          name="locationVisibility"
          label="Who sees it"
          value={str("locationVisibility")}
        />
      </fieldset>

      <VisibilitySelect
        id="p-qual-vis"
        name="qualificationsVisibility"
        label="Who sees my qualifications"
        value={str("qualificationsVisibility")}
      />
      <SubmitButton className="w-fit" pendingLabel="Saving…">
        Save portfolio
      </SubmitButton>
    </form>
  );
}

export function ContactForm({ initial }: { initial: { email: string; phone: string } }) {
  const [state, action] = useActionState(saveContactAction, initialFormState);
  const v = state.values ?? initial;
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="c-email" label="Contact email" error={state.fields?.email}>
          {(p) => (
            <Input {...p} name="email" type="email" autoComplete="email" defaultValue={v.email} />
          )}
        </Field>
        <Field id="c-phone" label="Phone (optional)" error={state.fields?.phone}>
          {(p) => (
            <Input {...p} name="phone" type="tel" autoComplete="tel" defaultValue={v.phone} />
          )}
        </Field>
      </div>
      <SubmitButton className="w-fit" variant="outline" pendingLabel="Saving…">
        Save contact details
      </SubmitButton>
    </form>
  );
}

export function AddItemForm() {
  const [state, dispatch] = useActionState(addItemAction, initialFormState);
  const v = state.status === "error" ? state.values : undefined;
  return (
    <form action={dispatch} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <Field id="i-title" label="Project title" error={state.fields?.title}>
        {(p) => <Input {...p} name="title" maxLength={120} defaultValue={v?.title ?? ""} />}
      </Field>
      <Field id="i-desc" label="What you did" error={state.fields?.description}>
        {(p) => (
          <Textarea
            {...p}
            name="description"
            rows={3}
            maxLength={2000}
            defaultValue={v?.description ?? ""}
          />
        )}
      </Field>
      <Field
        id="i-url"
        label="Link (optional)"
        hint="GitHub, a live demo or a write-up"
        error={state.fields?.url}
      >
        {(p) => (
          <Input {...p} name="url" type="url" placeholder="https://" defaultValue={v?.url ?? ""} />
        )}
      </Field>
      <SubmitButton className="w-fit" variant="outline" pendingLabel="Adding…">
        Add project
      </SubmitButton>
    </form>
  );
}

export function AddQualificationForm() {
  const [state, dispatch] = useActionState(addQualificationAction, initialFormState);
  const v = state.status === "error" ? state.values : undefined;
  return (
    <form action={dispatch} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_7rem]">
        <Field id="q-title" label="Qualification" error={state.fields?.title}>
          {(p) => (
            <Input
              {...p}
              name="title"
              maxLength={120}
              placeholder="BSc Statistics"
              defaultValue={v?.title ?? ""}
            />
          )}
        </Field>
        <Field id="q-inst" label="School or issuer" error={state.fields?.institution}>
          {(p) => (
            <Input {...p} name="institution" maxLength={120} defaultValue={v?.institution ?? ""} />
          )}
        </Field>
        <Field id="q-year" label="Year" error={state.fields?.year}>
          {(p) => (
            <Input
              {...p}
              name="year"
              inputMode="numeric"
              maxLength={4}
              defaultValue={v?.year ?? ""}
            />
          )}
        </Field>
      </div>
      <SubmitButton className="w-fit" variant="outline" pendingLabel="Adding…">
        Add qualification
      </SubmitButton>
    </form>
  );
}

/** Uploads one file straight to the private bucket with a one-time link, then lets the server check it. */
export function FileUpload({
  target,
  targetId,
  label,
}: {
  target: "item" | "qualification";
  targetId: string;
  label: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const upload = (file: File) =>
    startTransition(async () => {
      setMessage(null);
      if (file.size > MAX_FILE_BYTES) {
        setMessage({ ok: false, text: "Files can be up to 10 MB." });
        return;
      }
      const start = await startUploadAction({
        target,
        targetId,
        fileName: file.name,
        size: file.size,
        mime: file.type,
      });
      if (!start.ok) {
        setMessage({ ok: false, text: start.message });
        return;
      }
      const { error } = await createSupabaseBrowserClient()
        .storage.from("portfolio")
        .uploadToSignedUrl(start.path, start.token, file, { contentType: file.type });
      if (error) {
        setMessage({ ok: false, text: "The upload failed. Please try again." });
        return;
      }
      const done = await finishUploadAction({
        path: start.path,
        target,
        targetId,
        fileName: file.name,
      });
      setMessage({ ok: done.ok, text: done.message });
      if (done.ok) router.refresh();
    });

  return (
    <div className="flex flex-col gap-1">
      <input
        ref={input}
        type="file"
        accept="application/pdf,image/png,image/jpeg,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) upload(file);
        }}
      />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="w-fit"
        disabled={pending}
        onClick={() => input.current?.click()}
        aria-label={label}
      >
        {pending ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Upload className="size-4" aria-hidden="true" />
        )}
        {pending ? "Uploading…" : "Attach file"}
      </Button>
      {message ? (
        <p
          role={message.ok ? "status" : "alert"}
          className={cn("text-xs", message.ok ? "text-muted-foreground" : "text-destructive")}
        >
          {message.text}
        </p>
      ) : null}
    </div>
  );
}

export function CompanyForm({ initial }: { initial: { companyName: string; website: string } }) {
  const [state, action] = useActionState(saveCompanyAction, initialFormState);
  const v = state.values ?? initial;
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <Field id="co-name" label="Company or organisation" error={state.fields?.companyName}>
        {(p) => <Input {...p} name="companyName" maxLength={100} defaultValue={v.companyName} />}
      </Field>
      <Field id="co-web" label="Website (optional)" error={state.fields?.website}>
        {(p) => (
          <Input {...p} name="website" type="url" placeholder="https://" defaultValue={v.website} />
        )}
      </Field>
      <SubmitButton className="w-fit" pendingLabel="Saving…">
        Save company details
      </SubmitButton>
    </form>
  );
}

export function HireRequestForm({ username, name }: { username: string; name: string }) {
  const [state, action] = useActionState(sendHireRequestAction, initialFormState);
  if (state.status === "success") return <FormMessage state={state} />;
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="username" value={username} />
      <FormMessage state={state} />
      <Field id="h-title" label="What is the work?" error={state.fields?.title}>
        {(p) => (
          <Input
            {...p}
            name="title"
            maxLength={120}
            placeholder="Three-week sales analysis"
            defaultValue={state.values?.title ?? ""}
          />
        )}
      </Field>
      <Field
        id="h-message"
        label={`Message to ${name}`}
        hint="Describe the work, timing and how you would like to talk. No payments happen on this site."
        error={state.fields?.message}
      >
        {(p) => (
          <Textarea
            {...p}
            name="message"
            rows={5}
            maxLength={3000}
            defaultValue={state.values?.message ?? ""}
          />
        )}
      </Field>
      <SubmitButton className="w-fit" pendingLabel="Sending…">
        Send hire request
      </SubmitButton>
    </form>
  );
}

export function ReviewForm({ requestId }: { requestId: string }) {
  const [state, action] = useActionState(leaveReviewAction, initialFormState);
  if (state.status === "success") return <FormMessage state={state} />;
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="requestId" value={requestId} />
      <FormMessage state={state} />
      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium">Your rating</legend>
        <div className="flex flex-wrap gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              className="flex min-h-11 cursor-pointer items-center gap-1 rounded-lg border border-border px-3 text-sm has-checked:border-primary has-checked:bg-accent has-checked:text-accent-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring"
            >
              <input
                type="radio"
                name="rating"
                value={n}
                className="sr-only"
                defaultChecked={state.values?.rating === String(n)}
              />
              <Star className="size-4 fill-current text-warning" aria-hidden="true" />
              {n}
              <span className="sr-only"> out of 5 stars</span>
            </label>
          ))}
        </div>
        {state.fields?.rating ? (
          <p className="text-sm font-medium text-destructive">{state.fields.rating}</p>
        ) : null}
      </fieldset>
      <Field
        id={`r-comment-${requestId}`}
        label="Comment (shown on their portfolio)"
        error={state.fields?.comment}
      >
        {(p) => (
          <Textarea
            {...p}
            name="comment"
            rows={3}
            maxLength={2000}
            defaultValue={state.values?.comment ?? ""}
          />
        )}
      </Field>
      <SubmitButton className="w-fit" size="sm" pendingLabel="Saving…">
        Post review
      </SubmitButton>
    </form>
  );
}

export function ReplyForm({ reviewId }: { reviewId: string }) {
  const [state, action] = useActionState(replyToReviewAction, initialFormState);
  if (state.status === "success") return <FormMessage state={state} />;
  return (
    <form action={action} className="flex flex-col gap-2" noValidate>
      <input type="hidden" name="reviewId" value={reviewId} />
      <FormMessage state={state} />
      <Field
        id={`reply-${reviewId}`}
        label="Reply once (shown under the review)"
        error={state.fields?.reply}
      >
        {(p) => <Textarea {...p} name="reply" rows={2} maxLength={2000} />}
      </Field>
      <SubmitButton className="w-fit" size="sm" variant="outline" pendingLabel="Posting…">
        Post reply
      </SubmitButton>
    </form>
  );
}

/** A small disclosure with the report form inside. */
export function ReportButton({
  kind,
  targetId,
  label,
}: {
  kind: "profile" | "review" | "request";
  targetId: string;
  label: string;
}) {
  const [state, action] = useActionState(reportAction, initialFormState);
  return (
    <details className="group text-sm">
      <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-1.5 rounded-md px-2 text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
        <Flag className="size-3.5" aria-hidden="true" />
        {label}
      </summary>
      {state.status === "success" ? (
        <div className="mt-2">
          <FormMessage state={state} />
        </div>
      ) : (
        <form
          action={action}
          className="mt-2 flex max-w-md flex-col gap-3 rounded-2xl border border-border bg-card p-4"
          noValidate
        >
          <input type="hidden" name="kind" value={kind} />
          <input type="hidden" name="targetId" value={targetId} />
          <FormMessage state={state} />
          <Field id={`rep-reason-${targetId}`} label="Reason">
            {(p) => (
              <Select {...p} name="reason" defaultValue="spam">
                {REPORT_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {reportReasonLabel[r]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field
            id={`rep-details-${targetId}`}
            label="Details (optional)"
            error={state.fields?.details}
          >
            {(p) => <Textarea {...p} name="details" rows={2} maxLength={1000} />}
          </Field>
          <SubmitButton size="sm" variant="outline" className="w-fit" pendingLabel="Sending…">
            Send report
          </SubmitButton>
        </form>
      )}
    </details>
  );
}
