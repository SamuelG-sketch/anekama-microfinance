import Link from "next/link";
import { ArrowRight, Calculator, Handshake, Shield, Zap } from "lucide-react";
import { HeroSlider, TestimonialSlider } from "@/components/HomeInteractive";
import { homeServices, posts } from "@/lib/data";

export default function HomePage() {
  return (
    <>
      <header className="site-hero">
        <HeroSlider />
        <div className="overlay" />
        <div className="header-content hero-load">
          <h1>Your Financial Partner</h1>
          <p>Flexible microfinance with competitive rates and personal service, built around what you need to move forward.</p>
          <div className="cta-row">
            <Link href="/contact" className="btn btn-gold">Get started <ArrowRight size={18} /></Link>
            <Link href="/calculator" className="btn btn-ghost"><Calculator size={18} /> Loan calculator</Link>
          </div>
        </div>
      </header>
      <main>
        <section className="facts" aria-label="Why choose us">
          <div className="container">
            <div className="facts-grid">
              <div className="fact"><span className="fact-icon"><Zap /></span><div><strong>10-minute emergency loans</strong><span>Fast processing for urgent needs</span></div></div>
              <div className="fact"><span className="fact-icon"><Handshake /></span><div><strong>Flexible repayment</strong><span>Terms that fit your cash flow</span></div></div>
              <div className="fact"><span className="fact-icon"><Shield /></span><div><strong>Over a decade of service</strong><span>Transparent and trusted</span></div></div>
            </div>
          </div>
        </section>
        <section className="section">
          <div className="container about-content">
            <div className="about-text">
              <div className="section-head" style={{ marginBottom: 16 }}><h2>About Anekama Microfinance</h2></div>
              <h3>Your trusted financial partner</h3>
              <p>Anekama Microfinance has served clients with reliable microfinance services for over a decade. Our mission is to provide accessible financial solutions with transparency and integrity.</p>
              <p>Financial needs vary, so we offer customized loan packages with flexible repayment terms to suit your situation.</p>
              <Link href="/about" className="btn btn-green">Learn more about us</Link>
            </div>
            <div className="about-image"><img src="/img/no4.jpg" alt="About Anekama Microfinance" /></div>
          </div>
        </section>
        <section className="section services">
          <div className="container">
            <div className="section-head">
              <h2>Our services</h2>
              <p>Loans designed for individuals and businesses, with clear terms from the start.</p>
            </div>
            <div className="services-grid">
              {homeServices.map((service) => (
                <article className="service-card" key={service.title}>
                  <div className="service-image"><img src={service.image} alt={service.title} /></div>
                  <div className="service-content">
                    {service.tag ? <span className="tag">{service.tag}</span> : null}
                    <h3>{service.title}</h3>
                    <p>{service.text}</p>
                    <Link href={service.href} className="btn btn-line">Learn more</Link>
                  </div>
                </article>
              ))}
            </div>
            <div className="center"><Link href="/services" className="btn btn-gold">View all services</Link></div>
          </div>
        </section>
        <section className="section">
          <div className="container">
            <div className="section-head">
              <h2>What our clients say</h2>
              <p>Real experiences from people we have helped.</p>
            </div>
            <TestimonialSlider />
          </div>
        </section>
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <h2>Latest blog posts</h2>
              <p>News, media features and financial tips from our team.</p>
            </div>
            <div className="blog-grid">
              {posts.slice(0, 2).map((post) => (
                <article className="blog-card" key={post.title}>
                  <div className="blog-image"><img src={post.image} alt={post.alt} /></div>
                  <div className="blog-content">
                    <p className="blog-date">{post.date}</p>
                    <h3 className="blog-title">{post.title}</h3>
                    <p className="blog-excerpt">{post.excerpt.slice(0, 90)}...</p>
                    <Link href="/blog" className="read-more">Read more <ArrowRight size={16} /></Link>
                  </div>
                </article>
              ))}
            </div>
            <div className="center"><Link href="/blog" className="btn btn-green">View all posts</Link></div>
          </div>
        </section>
        <section className="container">
          <div className="cta-band">
            <h2>Ready to move your plans forward?</h2>
            <Link href="/contact" className="btn btn-green">Talk to us today</Link>
          </div>
        </section>
      </main>
    </>
  );
}
