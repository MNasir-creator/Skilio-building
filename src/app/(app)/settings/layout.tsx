import { SettingsNav } from "@/components/app/settings-nav";
import { requireOnboardedUser } from "@/server/auth";

/** All settings pages share one set of tabs (the side menu has a single Settings item). */
export default async function SettingsLayout({ children }: LayoutProps<"/settings">) {
  const { profile } = await requireOnboardedUser("/settings/profile");
  const tabs = [
    { href: "/settings/profile", label: "Profile" },
    { href: "/settings/privacy", label: "Privacy and time zone" },
    profile.account_type === "client"
      ? { href: "/settings/company", label: "Company" }
      : { href: "/settings/portfolio", label: "Portfolio" },
    { href: "/settings/billing", label: "Billing" },
  ];
  return (
    <div className="flex flex-col gap-6">
      <SettingsNav tabs={tabs} />
      <div>{children}</div>
    </div>
  );
}
