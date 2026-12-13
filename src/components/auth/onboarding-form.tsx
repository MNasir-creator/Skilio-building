"use client";

import { useActionState, useSyncExternalStore } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input, Select } from "@/components/ui/input";
import { completeOnboardingAction } from "@/server/actions/account";

const noop = () => () => {};

export function OnboardingForm({
  timeZones,
  defaultAccountType = "learner",
}: {
  timeZones: string[];
  defaultAccountType?: "learner" | "client";
}) {
  const [state, action] = useActionState(completeOnboardingAction, initialFormState);
  // The browser's own time zone as the default (server renders UTC first).
  const browserZone = useSyncExternalStore(
    noop,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => "UTC",
  );
  const defaultZone =
    state.values?.timezone || (timeZones.includes(browserZone) ? browserZone : "UTC");
  const accountType = state.values?.accountType || defaultAccountType;

  return (
    <form action={action} className="group flex flex-col gap-6" noValidate>
      <FormMessage state={state} />
      <Field
        id="username"
        label="Username"
        hint="3–30 characters: lowercase letters, numbers and underscores. You cannot change it later."
        error={state.fields?.username}
      >
        {(p) => (
          <Input
            {...p}
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            defaultValue={state.values?.username}
          />
        )}
      </Field>
      <Field id="displayName" label="Display name (optional)" error={state.fields?.displayName}>
        {(p) => (
          <Input
            {...p}
            name="displayName"
            autoComplete="name"
            defaultValue={state.values?.displayName}
          />
        )}
      </Field>
      <Field
        id="dateOfBirth"
        label="Date of birth"
        hint="Kept private. You must be 13 or older. Hiring features are for adults only."
        error={state.fields?.dateOfBirth}
      >
        {(p) => (
          <Input
            {...p}
            name="dateOfBirth"
            type="date"
            autoComplete="bday"
            required
            defaultValue={state.values?.dateOfBirth}
          />
        )}
      </Field>
      <Field
        id="timezone"
        label="Time zone"
        hint="Used for your daily streak. You can change it once every 30 days."
        error={state.fields?.timezone}
      >
        {(p) => (
          <Select {...p} name="timezone" key={defaultZone} defaultValue={defaultZone} required>
            {timeZones.map((zone) => (
              <option key={zone} value={zone}>
                {zone.replaceAll("_", " ")}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <fieldset
        className="flex flex-col gap-3"
        aria-describedby={state.fields?.accountType ? "accountType-error" : undefined}
      >
        <legend className="mb-1 text-sm font-medium">How will you use the site?</legend>
        {[
          {
            value: "learner",
            title: "To learn and practise",
            text: "Lessons, problems, projects and teams.",
          },
          {
            value: "client",
            title: "To hire people",
            text: "Find and contact learners. Adults only.",
          },
        ].map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer gap-3 rounded-lg border border-border p-4 has-[:checked]:border-primary has-[:checked]:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
          >
            <input
              type="radio"
              name="accountType"
              value={option.value}
              defaultChecked={accountType === option.value}
              className="mt-1 size-4 accent-[var(--primary)]"
            />
            <span>
              <span className="block font-medium">{option.title}</span>
              <span className="block text-sm text-muted-foreground">{option.text}</span>
            </span>
          </label>
        ))}
        {state.fields?.accountType ? (
          <p id="accountType-error" className="text-sm font-medium text-destructive">
            {state.fields.accountType}
          </p>
        ) : null}
      </fieldset>
      {/* Learners only (hidden while "To hire people" is chosen). Adults only: the server and database refuse it for under-18s. */}
      <label className="hidden cursor-pointer gap-3 rounded-lg border border-border p-4 group-has-[input[name=accountType][value=learner]:checked]:flex has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
        <input
          type="checkbox"
          name="findable"
          defaultChecked={state.values?.findable === "on"}
          className="mt-1 size-4 accent-[var(--primary)]"
        />
        <span>
          <span className="block font-medium">Let people who hire find me</span>
          <span className="block text-sm text-muted-foreground">
            Hirers can see your skills and send you a hire request. 18 or older only. You can switch
            it off any time on the Get hired page.
          </span>
        </span>
      </label>
      <SubmitButton size="lg" pendingLabel="Saving…">
        Finish setting up
      </SubmitButton>
    </form>
  );
}
