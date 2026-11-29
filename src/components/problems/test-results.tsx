import { Lock } from "lucide-react";
import { VerdictBadge } from "@/components/problems/status-badge";
import { cn } from "@/lib/utils";
import { formatValue, type JsonValue } from "@/lib/grading/values";
import type { PublicTestResult } from "@/lib/grading/verdict";

function Value({
  label,
  value,
  className,
}: {
  label: string;
  value: JsonValue | undefined;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="overflow-x-auto rounded-md bg-muted px-3 py-2 font-mono text-xs whitespace-pre">
        {value === undefined ? "—" : formatValue(value)}
      </dd>
    </div>
  );
}

export interface SampleView {
  n: number;
  status: PublicTestResult["status"];
  args: JsonValue[];
  expected: JsonValue;
  actual?: JsonValue;
  error?: string;
  stdout?: string;
}

/** One visible (sample) test: input, expected, what the code returned. */
export function SampleResult({ r }: { r: SampleView }) {
  return (
    <li className="flex flex-col gap-3 rounded-lg border border-border p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">Example {r.n}</span>
        <VerdictBadge status={r.status} />
      </div>
      {/* Each label/value pair is one <div> directly inside <dl>, as HTML requires. */}
      <dl className="grid gap-3 sm:grid-cols-2">
        <Value label="Input" value={r.args} className="sm:col-span-2" />
        <Value label="Expected" value={r.expected} />
        <Value label="Your result" value={r.actual} />
      </dl>
      {r.error ? (
        <pre className="overflow-x-auto rounded-md bg-destructive/10 px-3 py-2 font-mono text-xs whitespace-pre-wrap text-destructive">
          {r.error}
        </pre>
      ) : null}
      {r.stdout ? (
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">Printed output</span>
          <pre className="max-h-40 overflow-auto rounded-md bg-muted px-3 py-2 font-mono text-xs">
            {r.stdout}
          </pre>
        </div>
      ) : null}
    </li>
  );
}

/** Full verdict list: samples in detail, hidden tests as pass/fail only. */
export function VerdictResults({ results }: { results: PublicTestResult[] }) {
  const samples = results.filter((r) => r.kind === "sample");
  const hidden = results.filter((r) => r.kind === "hidden");
  return (
    <div className="flex flex-col gap-4">
      {samples.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {samples.map((r) => (
            <SampleResult key={`s${r.n}`} r={r} />
          ))}
        </ul>
      ) : null}
      {hidden.length > 0 ? (
        <div className="flex flex-col gap-2">
          <h4 className="flex items-center gap-1.5 text-sm font-medium">
            <Lock className="size-3.5" aria-hidden="true" /> Hidden tests
          </h4>
          <p className="text-xs text-muted-foreground">
            Hidden tests check cases you cannot see, so their inputs and outputs stay private.
          </p>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {hidden.map((r) => (
              <li
                key={`h${r.n}`}
                className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm"
              >
                <span>Hidden test {r.n}</span>
                <VerdictBadge status={r.status} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
