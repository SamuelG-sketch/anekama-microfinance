import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { getPost } from "@/lib/posts";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  return post
    ? {
        title: post.title,
        description: post.excerpt,
        alternates: { canonical: `/blog/${post.slug}` },
      }
    : { title: "Post not found" };
}

function ArticleContent({ content }: { content: string }) {
  const blocks = content.split(/\n\s*\n/).filter(Boolean);

  return (
    <div className="article-content">
      {blocks.map((block, index) => {
        const lines = block.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
        const heading = lines[0]?.match(/^##\s+(.+)/);
        if (heading) return <h2 key={index}>{heading[1]}</h2>;

        const bullets = lines.filter((line) => /^[-*]\s+/.test(line));
        if (bullets.length === lines.length) {
          return (
            <ul key={index}>
              {bullets.map((line, bulletIndex) => (
                <li key={bulletIndex}>{line.replace(/^[-*]\s+/, "")}</li>
              ))}
            </ul>
          );
        }

        return <p key={index}>{lines.join(" ")}</p>;
      })}
    </div>
  );
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <>
      <PageHero title={post.title} text={post.excerpt} image={post.image} />
      <main>
        <section className="section article-section">
          <div className="container">
            <Link href="/blog" className="btn btn-line article-back">
              <ArrowLeft size={18} /> Back to All Posts
            </Link>

            <article className="article-shell">
              <div className="article-header">
                <span className="blog-category">{post.category}</span>
                <div className="article-meta">
                  <span>{post.date}</span>
                  <span>{post.readingTime} min read</span>
                </div>
              </div>
              <img className="article-featured-image" src={post.image} alt={post.alt} />
              <ArticleContent content={post.content} />
            </article>

            <div className="article-back-bottom">
              <Link href="/blog" className="btn btn-line">
                <ArrowLeft size={18} /> Back to All Posts
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
