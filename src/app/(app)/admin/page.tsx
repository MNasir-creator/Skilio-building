import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { RoleToggle } from "@/components/app/role-toggle";
import { EmptyState } from "@/components/states/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireAdmin } from "@/server/auth";
import { createSupabaseAdminClient } from "@/server/supabase/admin";

export const metadata: Metadata = { title: "Admin" };

const ROLES = ["mentor", "judge", "admin"] as const;

interface UserRow {
  id: string;
  username: string | null;
  display_name: string | null;
  account_type: string;
  created_at: string;
}

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().toLowerCase().slice(0, 30) : "";
  const search = q.replace(/[^a-z0-9_]/g, "");

  // Admin client: this page is only reached after requireAdmin() above.
  const admin = createSupabaseAdminClient();
  let query = admin
    .from("profiles")
    .select("id, username, display_name, account_type, created_at")
    .not("onboarded_at", "is", null)
    .order("created_at", { ascending: false })
    .limit(50);
  if (search) query = query.ilike("username", `%${search}%`);
  const { data: users, error } = await query.returns<UserRow[]>();

  const ids = (users ?? []).map((u) => u.id);
  const { data: roles } = ids.length
    ? await admin.from("user_roles").select("user_id, role").in("user_id", ids)
    : { data: [] as { user_id: string; role: string }[] };
  const rolesByUser = new Map<string, Set<string>>();
  for (const r of roles ?? []) {
    if (!rolesByUser.has(r.user_id)) rolesByUser.set(r.user_id, new Set());
    rolesByUser.get(r.user_id)!.add(r.role);
  }

  const { data: audit } = await admin
    .from("audit_log")
    .select("id, action, target_id, details, created_at, actor_id")
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <>
      <PageHeader
        title="Admin"
        description="Manage staff roles. Every change is written to the audit log."
      />
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Users and roles</CardTitle>
            <CardDescription>Showing up to 50 users, newest first.</CardDescription>
          </CardHeader>
          <form className="flex flex-col gap-2 sm:flex-row" role="search">
            <label htmlFor="q" className="sr-only">
              Search by username
            </label>
            <Input
              id="q"
              name="q"
              defaultValue={search}
              placeholder="Search by username"
              className="sm:max-w-xs"
            />
            <Button type="submit" variant="outline">
              Search users
            </Button>
          </form>

          {error ? (
            <p role="alert" className="text-sm text-destructive">
              Users could not be loaded.
            </p>
          ) : !users?.length ? (
            <EmptyState
              title="No users found"
              description={search ? "Try another username." : undefined}
            />
          ) : (
            <div className="-mx-6 overflow-x-auto px-6">
              <table className="w-full min-w-[36rem] text-left text-sm">
                <caption className="sr-only">Users and their staff roles</caption>
                <thead className="border-b border-border text-muted-foreground">
                  <tr>
                    <th scope="col" className="py-2 pr-4 font-medium">
                      User
                    </th>
                    <th scope="col" className="py-2 pr-4 font-medium">
                      Type
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      Roles
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-4 align-top">
                        <p className="font-medium">@{u.username}</p>
                        {u.display_name ? (
                          <p className="text-muted-foreground">{u.display_name}</p>
                        ) : null}
                      </td>
                      <td className="py-3 pr-4 align-top capitalize">{u.account_type}</td>
                      <td className="py-3 align-top">
                        <div className="flex flex-wrap gap-2">
                          {ROLES.map((role) => (
                            <RoleToggle
                              key={role}
                              userId={u.id}
                              username={u.username ?? ""}
                              role={role}
                              hasRole={rolesByUser.get(u.id)?.has(role) ?? false}
                            />
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Audit log</CardTitle>
            <CardDescription>
              The 20 most recent privileged actions. Entries cannot be edited or deleted.
            </CardDescription>
          </CardHeader>
          {!audit?.length ? (
            <EmptyState title="No actions yet" />
          ) : (
            <ul className="divide-y divide-border text-sm">
              {audit.map((a) => (
                <li key={a.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                  <span>
                    <span className="font-mono">{a.action}</span>{" "}
                    <span className="text-muted-foreground">
                      {(a.details as { role?: string } | null)?.role ?? ""}
                    </span>
                  </span>
                  <time className="text-muted-foreground" dateTime={a.created_at}>
                    {new Date(a.created_at).toISOString().replace("T", " ").slice(0, 16)} UTC
                  </time>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
