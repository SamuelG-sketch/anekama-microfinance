import { RoleForm } from "@/components/Forms";
import { requireRole } from "@/lib/auth";
import type { Profile } from "@/lib/types";

export default async function AdminUsersPage() {
  const session = await requireRole(["admin"]);
  const { data: profilesData } = await session.supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  const profiles = (profilesData ?? []) as Profile[];

  return (
    <>
      <h1 className="page-title" style={{ marginBottom: 4 }}>Users &amp; Roles</h1>
      <p className="lede" style={{ marginBottom: 24 }}>
        Assign customer, staff, or admin roles. To protect access, you cannot change your own role.
      </p>
      {profiles.length === 0 ? (
        <p className="lede">No user profiles found.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Joined</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((profile) => {
                const isSelf = profile.id === session.user.id;
                return (
                  <tr key={profile.id}>
                    <td>
                      <strong>{profile.full_name || "Unnamed user"}</strong>
                      <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>{profile.id}</div>
                    </td>
                    <td>{profile.phone || "—"}</td>
                    <td>{new Date(profile.created_at).toLocaleDateString("en-UG")}</td>
                    <td>
                      <RoleForm id={profile.id} role={profile.role} disabled={isSelf} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
