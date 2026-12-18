import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Blog",
  description: "News, media features, and financial insights from Anekama Microfinance.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <PageHero title="Our Blog" text="Financial insights and company news" image="/img/at.jpg" />
      <main>
        <section className="section">
          <div className="container">
            <div className="section-head">
              <h2>Latest Articles</h2>
              <p>Stay informed with our financial tips, media spotlights, and community updates.</p>
            </div>
            <div className="blog-grid full">
              {posts.map((post) => (
                <article className="blog-card" key={post.id ?? post.title}>
                  <div className="blog-image">
                    <img src={post.image} alt={post.alt} />
                  </div>
                  <div className="blog-content">
                    <div className="blog-meta">
                      <span className="blog-category">{post.category}</span>
                      <span>{post.readingTime} min read</span>
                    </div>
                    <p className="blog-date">{post.date}</p>
                    <h3 className="blog-title">{post.title}</h3>
                    <p className="blog-excerpt">{post.excerpt}</p>
                    <Link href={`/blog/${post.slug}`} className="blog-read-link">
                      Read Full Article <ArrowRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="container">
          <div className="cta-band">
            <div>
              <h2>Need tailored loan advice?</h2>
              <p>Estimate repayments or reach out to a relationship manager.</p>
            </div>
            <div className="cta-row">
              <Link href="/calculator" className="btn btn-green">Loan Calculator</Link>
              <Link href="/contact" className="btn btn-line">Contact Us</Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
