import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/Forms";
import { PageHero } from "@/components/PageHero";
import { branches, site } from "@/lib/data";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Anekama Microfinance for loan inquiries, customer support and financial assistance across Uganda.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHero title="Contact Us" text="We're here to help with your financial needs" image="/img/no2.jpg" />
      <main>
        <section className="section">
          <div className="container contact-grid">
            <div className="panel">
              <h3>Get In Touch</h3>
              <div className="stack">
                <div>
                  <h4><MapPin size={16} style={{ display: "inline", verticalAlign: "text-bottom", marginRight: 6 }} />Branches</h4>
                  {branches.map((branch) => (
                    <div key={branch.name} style={{ marginTop: 8 }}>
                      <strong>{branch.name}</strong>
                      <p>{branch.address}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <h4><Phone size={16} style={{ display: "inline", verticalAlign: "text-bottom", marginRight: 6 }} />Phone</h4>
                  {site.phones.map((phone) => (
                    <p key={phone.href}>
                      <a href={phone.href}>{phone.text}</a> ({phone.label})
                    </p>
                  ))}
                </div>
                <div>
                  <h4><Mail size={16} style={{ display: "inline", verticalAlign: "text-bottom", marginRight: 6 }} />Email</h4>
                  <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
                </div>
                <div className="hours">
                  <h4><Clock size={16} style={{ display: "inline", verticalAlign: "text-bottom", marginRight: 6 }} />Business Hours</h4>
                  <p><strong>Monday – Friday</strong></p>
                  {branches.map((branch) => (
                    <p key={branch.name}>{branch.name}: {branch.hours}</p>
                  ))}
                  <p><strong>Saturday:</strong> 9:00 AM – 3:00 PM</p>
                  <p><strong>Sunday:</strong> Closed</p>
                </div>
              </div>
            </div>
            <ContactForm />
          </div>
        </section>

        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <h2>Our Locations</h2>
              <p>Visit either of our Kampala or Maganjo branches.</p>
            </div>
            <div className="map-grid">
              {branches.map((branch) => (
                <div className="panel" key={branch.name}>
                  <h3>{branch.name}</h3>
                  <iframe src={branch.mapSrc} allowFullScreen loading="lazy" title={`${branch.name} location`} />
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
