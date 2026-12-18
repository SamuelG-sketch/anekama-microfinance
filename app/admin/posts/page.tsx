import Link from "next/link";
import { PostForm } from "@/components/PostForm";
import { DeletePostForm } from "@/components/Forms";
import { requireRole } from "@/lib/auth";
import type { BlogPostRecord } from "@/lib/types";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

const PAGE_SIZE = 12;

function buildPostsHref(query: string, page: number) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `/admin/posts?${search}` : "/admin/posts";
}

export default async function AdminPostsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const session = await requireRole(["admin"]);
  const resolved = await searchParams;
  const query = (resolved.q ?? "").trim();
  const parsedPage = Number.parseInt(resolved.page ?? "1", 10);
  const currentPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const from = (currentPage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let postsQuery = session.supabase
    .from("posts")
    .select("id,title,excerpt,content,category,reading_time,image_url,alt,published_at,created_at", { count: "exact" })
    .order("published_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, to);

  if (query) {
    const safeQuery = query.replace(/[,()%*]/g, " ").trim();
    if (safeQuery) {
      postsQuery = postsQuery.or(
        `title.ilike.%${safeQuery}%,excerpt.ilike.%${safeQuery}%,category.ilike.%${safeQuery}%`,
      );
    }
  }

  const [{ data, error, count }, { count: allCount }] = await Promise.all([
    postsQuery,
    session.supabase.from("posts").select("id", { count: "exact", head: true }),
  ]);

  const posts = (data ?? []) as BlogPostRecord[];
  const totalMatches = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalMatches / PAGE_SIZE));
  const showingFrom = totalMatches === 0 ? 0 : from + 1;
  const showingTo = Math.min(from + posts.length, totalMatches);

  return (
    <>
      <h1 className="page-title" style={{ marginBottom: 4 }}>Blog Posts</h1>
      <p className="lede" style={{ marginBottom: 24 }}>Add and review posts shown on the public blog.</p>
      {error ? <p className="notice">Unable to load posts: {error.message}</p> : null}

      <div className="post-manager-grid">
        <PostForm />

        <div className="post-list-panel">
          <div className="post-list-head">
            <h2>Published posts</h2>
            <span>{(allCount ?? 0).toLocaleString("en-UG")} total</span>
          </div>
          <form className="post-search" method="get" action="/admin/posts">
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Search title, excerpt, or category"
              aria-label="Search published posts"
            />
            <button type="submit" className="btn btn-green">Search</button>
            {query ? <Link href="/admin/posts" className="btn btn-line">Clear</Link> : null}
          </form>
          {posts.length === 0 ? (
            <p className="lede">
              {totalMatches > 0 && currentPage > totalPages
                ? "This page is beyond the available posts."
                : query ? "No posts match your search." : "No admin posts have been added yet."}
            </p>
          ) : (
            <div className="post-admin-list">
              {posts.map((post) => (
                <article className="post-admin-card" key={post.id}>
                  <img src={post.image_url} alt={post.alt} />
                  <div>
                    <p className="blog-date">{dateFormatter.format(new Date(`${post.published_at}T00:00:00Z`))}</p>
                    <span className="blog-category">{post.category}</span>
                    <h3>{post.title}</h3>
                    <p>{post.excerpt}</p>
                    <div className="post-admin-actions">
                      <DeletePostForm id={post.id} />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="pagination-bar post-pagination">
            <p className="lede">
              Showing {showingFrom.toLocaleString("en-UG")}–{showingTo.toLocaleString("en-UG")} of{" "}
              {totalMatches.toLocaleString("en-UG")} {totalMatches === 1 ? "post" : "posts"}
            </p>
            <div className="pagination-links">
              {currentPage > 1 ? (
                <Link href={buildPostsHref(query, currentPage - 1)} className="btn btn-line">
                  Previous
                </Link>
              ) : (
                <button type="button" className="btn btn-line" disabled>Previous</button>
              )}
              <span className="lede">Page {Math.min(currentPage, totalPages)} of {totalPages}</span>
              {currentPage < totalPages ? (
                <Link href={buildPostsHref(query, currentPage + 1)} className="btn btn-line">
                  Next
                </Link>
              ) : (
                <button type="button" className="btn btn-line" disabled>Next</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
