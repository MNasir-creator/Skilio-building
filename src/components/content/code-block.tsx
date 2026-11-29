"use client";

import { useRef, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

const LABELS: Record<string, string> = {
  python: "Python",
  cpp: "C++",
  bash: "Terminal",
  text: "Output",
};

/** A labelled code box with a Copy button. */
export function CodeBlock({
  language,
  children,
}: {
  language: string | null;
  children: ReactNode;
}) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const label = (language && LABELS[language]) ?? (language ? language : "Code");
  const isOutput = language === "text";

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
        <span className="font-medium">{isOutput ? "Output" : `Example · ${label}`}</span>
        {isOutput ? null : (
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
        )}
      </div>
      <pre ref={ref}>{children}</pre>
    </div>
  );
}
