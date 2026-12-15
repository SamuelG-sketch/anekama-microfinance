import type { Metadata } from "next";
import Link from "next/link";
import { ApplicationsTable } from "@/components/ApplicationsTable";
import { PageHero } from "@/components/PageHero";
import { signOut } from "@/lib/actions";
import { requireRole } from "@/lib/auth";
import type { LoanApplication } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const session = await requireRole(["customer"]);
  const { data: applications } = await session.supabase
    .from("loan_applications")
    .select("*")
    .eq("user_id", session.user.id)
    .order("created_at", { ascending: false });

  const rows = (applications ?? []) as LoanApplication[];

  return (
    <>
      <PageHero
        title={`Welcome${session.profile?.full_name ? `, ${session.profile.full_name}` : ""}`}
        text="Track your submitted loan applications and apply for new financing"
        image="/img/at.jpg"
      />
      <main>
        <section className="section">
          <div className="container">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14, marginBottom: 28 }}>
              <div>
                <h2 className="page-title" style={{ marginBottom: 4 }}>Your loan applications</h2>
                <p className="lede">Signed in as {session.user.email}</p>
              </div>
              <div className="cta-row">
                <Link href="/apply" className="btn btn-green">Apply for a loan</Link>
                <form action={signOut}>
                  <button type="submit" className="btn btn-line">Sign out</button>
                </form>
              </div>
            </div>
            <ApplicationsTable rows={rows} canDelete />
          </div>
        </section>
      </main>
    </>
  );
}
