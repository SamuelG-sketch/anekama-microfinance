import Link from "next/link";
import { DeleteUserForm, RoleForm } from "@/components/Forms";
import { requireRole } from "@/lib/auth";
import type { Profile, Role } from "@/lib/types";

const PAGE_SIZE = 25;
const validRoles = new Set<Role>(["customer", "staff", "admin"]);
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function buildUsersHref(params: { q?: string; role?: string; page?: number }) {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.role && params.role !== "all") sp.set("role", params.role);
  if (params.page && params.page > 1) sp.set("page", String(params.page));
  const query = sp.toString();
  return query ? `/admin/users?${query}` : "/admin/users";
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string; page?: string }>;
}) {
  const session = await requireRole(["admin"]);
  const resolved = await searchParams;
  const rawQuery = (resolved.q ?? "").trim();
  const roleParam = (resolved.role ?? "all").toLowerCase();
  const roleFilter: Role | "all" = validRoles.has(roleParam as Role) ? (roleParam as Role) : "all";
  const parsedPage = Number.parseInt(resolved.page ?? "1", 10);
  const currentPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const from = (currentPage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let listQuery = session.supabase
    .from("profiles")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, to);

  if (roleFilter !== "all") {
    listQuery = listQuery.eq("role", roleFilter);
  }

  if (rawQuery) {
    const safeTerm = rawQuery.replace(/[,()%*]/g, " ").trim();
    const orFilters: string[] = [];
    if (safeTerm) {
      orFilters.push(`full_name.ilike.%${safeTerm}%`, `phone.ilike.%${safeTerm}%`);
    }
    if (uuidPattern.test(rawQuery)) {
      orFilters.push(`id.eq.${rawQuery}`);
    }
    if (orFilters.length > 0) {
      listQuery = listQuery.or(orFilters.join(","));
    }
  }

  const [
    { data: profilesData, count: matchingCount },
    { count: allCount },
    { count: customerCount },
    { count: staffCount },
    { count: adminCount },
  ] = await Promise.all([
    listQuery,
    session.supabase.from("profiles").select("id", { count: "exact", head: true }),
    session.supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "customer"),
    session.supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "staff"),
    session.supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "admin"),
  ]);

  const profiles = (profilesData ?? []) as Profile[];
  const totalMatches = matchingCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalMatches / PAGE_SIZE));
  const showingFrom = totalMatches === 0 ? 0 : from + 1;
  const showingTo = Math.min(from + profiles.length, totalMatches);

  const tabs: { value: "all" | Role; label: string; count: number }[] = [
    { value: "all", label: "All", count: allCount ?? 0 },
    { value: "customer", label: "Customers", count: customerCount ?? 0 },
    { value: "staff", label: "Staff", count: staffCount ?? 0 },
    { value: "admin", label: "Admins", count: adminCount ?? 0 },
  ];

  return (
    <>
      <h1 className="page-title" style={{ marginBottom: 4 }}>Users &amp; Roles</h1>
      <p className="lede" style={{ marginBottom: 20 }}>
        Manage customer, staff, and admin accounts. You cannot change your own role or delete your own account.
      </p>

      <div className="users-toolbar">
        <div className="filter-tabs" role="navigation" aria-label="Filter users by role">
          {tabs.map((tab) => (
            <Link
              key={tab.value}
              href={buildUsersHref({ q: rawQuery || undefined, role: tab.value, page: 1 })}
              className={roleFilter === tab.value ? "filter-tab active" : "filter-tab"}
            >
              <span>{tab.label}</span>
              <span>({tab.count.toLocaleString("en-UG")})</span>
            </Link>
          ))}
        </div>

        <form className="search-bar" method="get" action="/admin/users">
          {roleFilter !== "all" ? <input type="hidden" name="role" value={roleFilter} /> : null}
          <input
            type="search"
            name="q"
            defaultValue={rawQuery}
            placeholder="Search name, phone, or user ID"
            aria-label="Search users"
          />
          <button type="submit" className="btn btn-green">Search</button>
          {rawQuery ? (
            <Link href={buildUsersHref({ role: roleFilter, page: 1 })} className="btn btn-line">
              Clear
            </Link>
          ) : null}
        </form>
      </div>

      {profiles.length === 0 ? (
        <div className="panel">
          <p className="lede">
            {totalMatches > 0 && currentPage > totalPages
              ? "This page is beyond the available results."
              : "No user profiles match your current filter."}
          </p>
          {totalMatches > 0 && currentPage > totalPages ? (
            <Link
              href={buildUsersHref({ q: rawQuery || undefined, role: roleFilter, page: totalPages })}
              className="btn btn-green"
              style={{ marginTop: 12 }}
            >
              Go to page {totalPages}
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="table-wrap responsive-table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Joined</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((profile) => {
                const isSelf = profile.id === session.user.id;
                return (
                  <tr key={profile.id}>
                    <td data-label="Account">
                      <strong>{profile.full_name || "Unnamed user"}</strong>
                      <div className="user-id">{profile.id}</div>
                    </td>
                    <td data-label="Phone">{profile.phone || "—"}</td>
                    <td data-label="Joined">{new Date(profile.created_at).toLocaleDateString("en-UG")}</td>
                    <td data-label="Role">
                      <RoleForm id={profile.id} role={profile.role} disabled={isSelf} />
                    </td>
                    <td data-label="Actions">
                      <DeleteUserForm id={profile.id} disabled={isSelf} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="pagination-bar">
        <p className="lede">
          Showing {showingFrom.toLocaleString("en-UG")}–{showingTo.toLocaleString("en-UG")} of{" "}
          {totalMatches.toLocaleString("en-UG")} {totalMatches === 1 ? "user" : "users"}
        </p>
        <div className="pagination-links">
          {currentPage > 1 ? (
            <Link
              href={buildUsersHref({ q: rawQuery || undefined, role: roleFilter, page: currentPage - 1 })}
              className="btn btn-line"
            >
              Previous
            </Link>
          ) : (
            <button type="button" className="btn btn-line" disabled>
              Previous
            </button>
          )}
          <span className="lede">
            Page {Math.min(currentPage, totalPages)} of {totalPages}
          </span>
          {currentPage < totalPages ? (
            <Link
              href={buildUsersHref({ q: rawQuery || undefined, role: roleFilter, page: currentPage + 1 })}
              className="btn btn-line"
            >
              Next
            </Link>
          ) : (
            <button type="button" className="btn btn-line" disabled>
              Next
            </button>
          )}
        </div>
      </div>
    </>
  );
}
