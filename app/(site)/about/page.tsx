import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <>
      <PageHero title="About Anekama Microfinance" text="Learn about our mission, vision, and values" image="/img/at.jpeg" />
      <main>
        <section className="section">
          <div className="container about-content">
            <div className="about-text">
              <h2 className="page-title">Our Story</h2>
              <p>Anekama Microfinance has been serving clients with reliable microfinance services for over a decade. Our mission is to provide accessible financial solutions with transparency and integrity.</p>
              <p>Founded in 2015, we started as a small lending institution with a vision to empower local businesses and individuals with financial tools to achieve their goals.</p>
              <h3>Our Mission</h3>
              <p>Offering innovative technology led financial solutions in order to nature a lasting relationship with all our stakeholders.</p>
              <h3>Our Vision</h3>
              <p>To be the customer&apos;s Financial institution of choice in Uganda.</p>
              <h3>Core Values</h3>
              <ul className="values-list">
                <li><strong>Customer centricity:</strong> Customer needs and preferences are a centre of our focus.</li>
                <li><strong>Professionalism:</strong> Treating our customers with high level of competence.</li>
                <li><strong>Integrity:</strong> We are committed to doing the right thing even when no one is watching us.</li>
                <li><strong>Team work:</strong> Working together as Anekama makes us effective and efficient.</li>
              </ul>
            </div>
            <div className="about-image"><img src="/img/nn11.jpg" alt="About Anekama Microfinance" /></div>
          </div>
        </section>
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <h2>Meet Our Leadership</h2>
              <p>Our experienced team is dedicated to your financial success.</p>
            </div>
            <article className="team-member" style={{ maxWidth: 360 }}>
              <img src="/img/at.jpg" alt="Katongole Arnold" />
              <div className="member-info">
                <h3>Katongole Arnold</h3>
                <p>Chief executive officer</p>
                <Link href="/team" className="btn btn-green">View Full Team</Link>
              </div>
            </article>
          </div>
        </section>
      </main>
    </>
  );
}
