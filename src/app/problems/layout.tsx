// Problem pages show the visitor's own solved state and submissions, so they render per request.
export const instant = false;

export default function ProblemsLayout({ children }: LayoutProps<"/problems">) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}
