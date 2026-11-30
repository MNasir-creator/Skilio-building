// Plans show the visitor's own Premium state, so the page renders per request.
export const instant = false;

export default function PremiumLayout({ children }: LayoutProps<"/premium">) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}
