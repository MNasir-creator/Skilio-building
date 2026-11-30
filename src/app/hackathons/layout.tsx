// Hackathon pages show the visitor's own registration and entry, so they render per request.
export const instant = false;

export default function HackathonsLayout({ children }: LayoutProps<"/hackathons">) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}
