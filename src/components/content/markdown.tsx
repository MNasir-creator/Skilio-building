import { isValidElement } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "@/components/content/code-block";
import { cn } from "@/lib/utils";

/**
 * Renders lesson Markdown safely: raw HTML in the source is NOT rendered
 * (react-markdown escapes it), and unsafe link schemes such as javascript:
 * are removed by react-markdown's default URL transform.
 */
export function Markdown({
  source,
  className,
  tryIt = false,
}: {
  source: string;
  className?: string;
  /** Show "Try it yourself" on Python examples (lessons only). */
  tryIt?: boolean;
}) {
  return (
    <div className={cn("md", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <a href={href} rel="noopener noreferrer nofollow" target="_blank">
              {children}
            </a>
          ),
          pre: ({ children }) => {
            const className = isValidElement<{ className?: string }>(children)
              ? (children.props.className ?? "")
              : "";
            const language = /language-([\w+-]+)/.exec(className)?.[1] ?? null;
            return (
              <CodeBlock language={language} tryIt={tryIt}>
                {children}
              </CodeBlock>
            );
          },
          table: ({ children }) => (
            <div className="md-table">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
