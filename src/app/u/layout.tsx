// Portfolio pages depend on who is looking (private, blocked, clients-only fields).
export const instant = false;

export default function PortfolioLayout({ children }: LayoutProps<"/u">) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}
