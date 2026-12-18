import { PostForm } from "@/components/PostForm";
import { requireRole } from "@/lib/auth";
import type { BlogPostRecord } from "@/lib/types";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export default async function AdminPostsPage() {
  const session = await requireRole(["admin"]);
  const { data, error } = await session.supabase
    .from("posts")
    .select("id,title,excerpt,image_url,alt,published_at,created_at")
    .order("published_at", { ascending: false });

  const posts = (data ?? []) as BlogPostRecord[];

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
            <span>{posts.length} {posts.length === 1 ? "post" : "posts"}</span>
          </div>
          {posts.length === 0 ? (
            <p className="lede">No admin posts have been added yet.</p>
          ) : (
            <div className="post-admin-list">
              {posts.map((post) => (
                <article className="post-admin-card" key={post.id}>
                  <img src={post.image_url} alt={post.alt} />
                  <div>
                    <p className="blog-date">{dateFormatter.format(new Date(`${post.published_at}T00:00:00Z`))}</p>
                    <h3>{post.title}</h3>
                    <p>{post.excerpt}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
