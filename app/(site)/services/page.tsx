import type { Metadata } from "next";
import Link from "next/link";
import { Lock, Percent, UserRound, Zap } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { services } from "@/lib/data";

export const metadata: Metadata = { title: "Services" };

const reasons = [
  { icon: <Zap />, title: "Quick Approval", text: "Get loan approval within minutes for most applications." },
  { icon: <Percent />, title: "Competitive Rates", text: "Enjoy some of the most competitive interest rates in the market." },
  { icon: <UserRound />, title: "Personalized Service", text: "Dedicated relationship managers for personalized attention." },
  { icon: <Lock />, title: "Secure & Confidential", text: "Your financial information is always kept secure and private." },
];

export default function ServicesPage() {
  return (
    <>
      <PageHero title="Our Services" text="Financial solutions tailored to your needs" image="/img/at.jpg" />
      <main>
        <section className="section">
          <div className="container">
            <div className="section-head">
              <h2>Comprehensive Financial Solutions</h2>
              <p>We offer a range of microfinance services designed to meet diverse financial needs.</p>
            </div>
            <div className="services-grid">
              {services.map((service) => (
                <article className="service-card" id={service.id} key={service.id}>
                  <div className="service-image"><img src={service.image} alt={service.title} /></div>
                  <div className="service-content">
                    <h3>{service.title}</h3>
                    <p>{service.summary}</p>
                    <ul className="service-features">
                      {service.features.map((feature) => <li key={feature}>{feature}</li>)}
                    </ul>
                    <Link href="/apply" className="btn btn-green">Apply Now</Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <h2>Why Choose Anekama Microfinance?</h2>
              <p>We&apos;re committed to providing exceptional financial services with integrity and transparency.</p>
            </div>
            <div className="features-grid">
              {reasons.map((reason) => (
                <article className="feature" key={reason.title}>
                  <span className="fact-icon">{reason.icon}</span>
                  <h3>{reason.title}</h3>
                  <p>{reason.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
