"use client";

import { useEffect, useRef, useState } from "react";
import Editor, { loader } from "@monaco-editor/react";

type MonacoState = "loading" | "ready" | "failed";

/** Follows the site's light/dark class on <html>. */
function useIsDark() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const update = () => setDark(root.classList.contains("dark"));
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return dark;
}

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  /** Called with Ctrl/Cmd+Enter (Run). */
  onRun?: () => void;
}

/**
 * Monaco code editor. Until Monaco has loaded (or if it cannot load, e.g. on a
 * blocked network) a plain, fully usable text box is shown with the same code.
 */
export function CodeEditor({ value, onChange, label, onRun }: CodeEditorProps) {
  const [state, setState] = useState<MonacoState>("loading");
  const dark = useIsDark();
  // Monaco registers the shortcut once, so it calls the latest onRun through a ref.
  const runRef = useRef(onRun);
  useEffect(() => {
    runRef.current = onRun;
  }, [onRun]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(
      () => active && setState((s) => (s === "loading" ? "failed" : s)),
      15_000,
    );
    const init = loader.init();
    init.then(() => active && setState("ready")).catch(() => active && setState("failed"));
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  if (state !== "ready") {
    return (
      <div className="flex h-full flex-col">
        <textarea
          aria-label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              onRun?.();
            } else if (e.key === "Tab" && !e.shiftKey) {
              // Indent with four spaces, like a code editor. (Esc then Tab leaves the box.)
              e.preventDefault();
              const el = e.currentTarget;
              const { selectionStart: start, selectionEnd: end } = el;
              const next = `${value.slice(0, start)}    ${value.slice(end)}`;
              onChange(next);
              requestAnimationFrame(() => el.setSelectionRange(start + 4, start + 4));
            }
          }}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          className="min-h-0 w-full flex-1 resize-none bg-card p-4 font-mono text-sm leading-6 text-foreground focus-visible:outline-none"
        />
        {state === "failed" ? (
          <p className="border-t border-border px-4 py-2 text-xs text-muted-foreground">
            The full editor could not load, so this is a simple text box. Your code works the same.
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <Editor
      height="100%"
      language="python"
      theme={dark ? "vs-dark" : "vs"}
      value={value}
      onChange={(v) => onChange(v ?? "")}
      onMount={(editor, monaco) => {
        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runRef.current?.());
      }}
      options={{
        ariaLabel: label,
        fontSize: 14,
        lineHeight: 22,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        tabSize: 4,
        insertSpaces: true,
        automaticLayout: true,
        padding: { top: 12, bottom: 12 },
        renderLineHighlight: "line",
        wordWrap: "on",
      }}
      loading={null}
    />
  );
}
