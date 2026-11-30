// Verification reads the certificate at request time (revocations show at once).
export const instant = false;

export default function VerifyLayout({ children }: LayoutProps<"/verify">) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}
