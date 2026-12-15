import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { team } from "@/lib/data";

export const metadata: Metadata = {
  title: "Our Team",
  description: "Meet the board and leadership team guiding Anekama Microfinance in Uganda.",
  alternates: { canonical: "/team" },
};

export default function TeamPage() {
  return (
    <>
      <PageHero title="Our Team" text="Meet the leadership and professionals behind Anekama Microfinance" image="/img/at.jpg" />
      <main>
        <section className="section">
          <div className="container">
            <div className="section-head">
              <h2>Leadership &amp; Board</h2>
              <p>Experienced financial professionals committed to transparent, customer-focused microfinance.</p>
            </div>
            <div className="team-grid">
              {team.map((member) => (
                <article className="team-member" key={member.name}>
                  <img src={member.image} alt={member.name} />
                  <div className="member-info">
                    <h3>{member.name}</h3>
                    <p style={{ color: "var(--gold-2)", fontWeight: 600, marginBottom: 8 }}>{member.role}</p>
                    <p>{member.bio}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="container">
          <div className="cta-band">
            <div>
              <h2>Join Our Team</h2>
              <p>We&apos;re always looking for talented individuals to join our growing team.</p>
            </div>
            <Link href="/contact" className="btn btn-green">Contact Us About Careers</Link>
          </div>
        </section>
      </main>
    </>
  );
}
