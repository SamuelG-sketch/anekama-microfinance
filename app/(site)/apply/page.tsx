import type { Metadata } from "next";
import Link from "next/link";
import { ApplyForm } from "@/components/Forms";
import { PageHero } from "@/components/PageHero";
import { requireRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Apply for a Loan",
  robots: { index: false, follow: false },
};

export default async function ApplyPage() {
  const session = await requireRole(["customer"]);

  return (
    <>
      <PageHero title="Apply for a Loan" text="Submit your loan request for quick review by our credit team" image="/img/at.jpg" />
      <main>
        <section className="section">
          <div className="container" style={{ maxWidth: 680 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
              <Link href="/account" className="btn btn-line">Back to my applications</Link>
              <Link href="/calculator" className="btn btn-gold">Estimate payments</Link>
            </div>
            <ApplyForm
              fullName={session.profile?.full_name ?? ""}
              phone={session.profile?.phone ?? ""}
            />
          </div>
        </section>
      </main>
    </>
  );
}
