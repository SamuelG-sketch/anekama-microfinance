import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/Forms";
import { PageHero } from "@/components/PageHero";
import { getSession, homeFor } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  const session = await getSession();
  if (session?.user && session.profile?.role) {
    redirect(homeFor(session.profile.role));
  }

  const configured = isSupabaseConfigured();

  return (
    <>
      <PageHero title="Sign in" text="Access your loan applications, staff review queue, or admin dashboard" image="/img/at.jpg" />
      <main>
        <section className="section">
          <div className="container" style={{ maxWidth: 520 }}>
            {!configured ? (
              <div className="notice">
                Supabase is not configured in this environment. Set <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to enable sign-in.
              </div>
            ) : null}
            <LoginForm />
            <p className="lede" style={{ marginTop: 18, textAlign: "center" }}>
              New customer? <Link href="/register" style={{ color: "var(--green)", fontWeight: 600 }}>Create an account</Link>
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
