"use client";

import { useRef, useState, type ReactNode } from "react";
import { Check, Copy, Play } from "lucide-react";
import { TryIt } from "@/components/content/try-it";

const LABELS: Record<string, string> = {
  python: "Python",
  "python-error": "Python",
  cpp: "C++",
  "cpp-error": "C++",
  bash: "Terminal",
  cmake: "CMake",
  csv: "CSV",
  text: "Output",
};

/** Blocks that show what a program printed rather than code to copy. */
const OUTPUT_LABELS: Record<string, string> = {
  text: "Output",
  console: "Example run (you type the input)",
};

/** A labelled code box with a Copy button. */
export function CodeBlock({
  language,
  children,
  tryIt = false,
}: {
  language: string | null;
  children: ReactNode;
  tryIt?: boolean;
}) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const [tryCode, setTryCode] = useState<string | null>(null);
  const canTry = tryIt && (language === "python" || language === "python-error");
  const label = (language && LABELS[language]) ?? (language ? language : "Code");
  const outputLabel = language ? OUTPUT_LABELS[language] : undefined;
  const isOutput = outputLabel !== undefined;

  async function copy() {
    const text = ref.current?.innerText ?? "";
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked; selecting the text is the fallback.
      const range = document.createRange();
      if (ref.current) {
        range.selectNodeContents(ref.current);
        window.getSelection()?.removeAllRanges();
        window.getSelection()?.addRange(range);
      }
    }
  }

  return (
    <div className="code-box">
      <div className="code-box-head">
        <span className="font-medium">{outputLabel ?? `${label} example`}</span>
        {isOutput ? null : (
          <span className="flex items-center gap-1">
          {canTry ? (
            <button
              type="button"
              onClick={() =>
                setTryCode((open) => (open === null ? (ref.current?.innerText ?? "").trimEnd() : null))
              }
              aria-expanded={tryCode !== null}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-primary hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <Play className="size-3.5" aria-hidden="true" />
              Try it yourself
            </button>
          ) : null}
          <button
            type="button"
            onClick={copy}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            aria-label={copied ? "Copied" : `Copy ${label} example`}
          >
            {copied ? (
              <Check className="size-3.5" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            {copied ? "Copied" : "Copy"}
          </button>
          </span>
        )}
      </div>
      {/* While trying, the editor takes the example's place. */}
      {/* Focusable so keyboard users can scroll long lines sideways. */}
      <pre
        ref={ref}
        hidden={tryCode !== null}
        tabIndex={0}
        aria-label={outputLabel ?? `${label} example code`}
        className="focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
      >
        {children}
      </pre>
      {tryCode !== null ? <TryIt initialCode={tryCode} /> : null}
    </div>
  );
}
