import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/Forms";
import { PageHero } from "@/components/PageHero";
import { getSession, homeFor } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create account",
  robots: { index: false, follow: false },
};

export default async function RegisterPage() {
  const session = await getSession();
  if (session?.user && session.profile?.role) {
    redirect(homeFor(session.profile.role));
  }

  const configured = isSupabaseConfigured();

  return (
    <>
      <PageHero title="Create an account" text="Register to apply for a loan and track your application status" image="/img/at.jpg" />
      <main>
        <section className="section">
          <div className="container" style={{ maxWidth: 520 }}>
            {!configured ? (
              <div className="notice">
                Supabase is not configured in this environment. Set <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to enable registration.
              </div>
            ) : null}
            <RegisterForm />
            <p className="lede" style={{ marginTop: 18, textAlign: "center" }}>
              Already have an account? <Link href="/login" style={{ color: "var(--green)", fontWeight: 600 }}>Sign in</Link>
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
