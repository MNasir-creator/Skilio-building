import { Check, Circle, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/**
 * A static HTML preview of the planned problem screen (Phase 1).
 * All content is sample data and is labelled as such.
 */

const problems = [
  { title: "Sum a list", level: "Easy", state: "solved" },
  { title: "Count word frequencies", level: "Easy", state: "open" },
  { title: "Rolling average", level: "Medium", state: "todo" },
  { title: "Merge sorted lists", level: "Medium", state: "todo" },
  { title: "Group sales by month", level: "Hard", state: "todo" },
] as const;

const tests = [
  { name: "simple sentence", time: "4 ms" },
  { name: "ignores case", time: "3 ms" },
  { name: "strips punctuation", time: "5 ms" },
] as const;

function Kw({ children }: { children: React.ReactNode }) {
  return <span className="text-primary">{children}</span>;
}
function Str({ children }: { children: React.ReactNode }) {
  return <span className="text-warning-foreground">{children}</span>;
}
function Cm({ children }: { children: React.ReactNode }) {
  return <span className="text-muted-foreground italic">{children}</span>;
}

export function ProblemPreview() {
  return (
    <div
      role="img"
      aria-label="Sample of the planned problem screen: a problem list, a Python editor and three passing sample tests."
      className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_24px_60px_-30px] shadow-foreground/25"
    >
      {/* Window chrome */}
      <div className="flex items-center gap-3 border-b border-border bg-muted/50 px-4 py-2.5">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
        </div>
        <span className="truncate font-mono text-xs text-muted-foreground">
          problems / count-word-frequencies
        </span>
        <Badge variant="sample" className="ml-auto">
          Sample
        </Badge>
      </div>

      <div className="grid md:grid-cols-[15rem_1fr]">
        {/* List pane */}
        <ul className="hidden border-r border-border p-2 md:block" aria-hidden="true">
          {problems.map((p) => (
            <li
              key={p.title}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm",
                p.state === "open" && "bg-accent text-accent-foreground",
              )}
            >
              {p.state === "solved" ? (
                <Check className="size-3.5 text-primary" />
              ) : (
                <Circle className="size-3.5 text-muted-foreground/60" />
              )}
              <span className="flex-1 truncate">{p.title}</span>
              <span className="text-[11px] text-muted-foreground">{p.level}</span>
            </li>
          ))}
        </ul>

        {/* Open pane */}
        <div className="flex min-w-0 flex-col" aria-hidden="true">
          <div className="border-b border-border px-5 py-4">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold">Count word frequencies</h3>
              <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">
                Easy · Python
              </span>
            </div>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Return a dictionary mapping each word to how often it appears. Ignore case and
              punctuation.
            </p>
          </div>

          <pre className="overflow-x-auto bg-background/60 px-5 py-4 font-mono text-[12.5px] leading-6">
            <code>
              <Kw>import</Kw> re{"\n"}
              <Kw>from</Kw> collections <Kw>import</Kw> Counter{"\n\n"}
              <Kw>def</Kw> count_words(text: str) -&gt; dict[str, int]:{"\n"}
              {"    "}
              <Cm># lower-case, then keep letters and apostrophes</Cm>
              {"\n"}
              {"    "}words = re.findall(<Str>r&quot;[a-z&apos;]+&quot;</Str>, text.lower()){"\n"}
              {"    "}
              <Kw>return</Kw> dict(Counter(words))
            </code>
          </pre>

          <div className="mt-auto border-t border-border px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-muted-foreground">
                Sample tests · run in your browser
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs">
                <Play className="size-3" /> Run
              </span>
            </div>
            <ul className="mt-3 space-y-1.5">
              {tests.map((t, i) => (
                <li key={t.name} className="flex items-center gap-2.5 text-sm">
                  <span
                    className="m-tick flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground"
                    style={{ "--d": i } as React.CSSProperties}
                  >
                    <Check className="size-2.5" strokeWidth={3} />
                  </span>
                  <span className="flex-1 font-mono text-xs">{t.name}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">{t.time}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
