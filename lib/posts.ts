import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { posts as staticPosts } from "@/lib/data";
import type { BlogPost, BlogPostRecord } from "@/lib/types";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

function recordToPost(record: BlogPostRecord): BlogPost {
  return {
    id: record.id,
    date: dateFormatter.format(new Date(`${record.published_at}T00:00:00Z`)),
    title: record.title,
    excerpt: record.excerpt,
    image: record.image_url,
    alt: record.alt,
  };
}

export async function getPosts(): Promise<BlogPost[]> {
  if (!isSupabaseConfigured()) return staticPosts;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .select("id,title,excerpt,image_url,alt,published_at,created_at")
    .order("published_at", { ascending: false });

  if (error) {
    console.error("Unable to load blog posts:", error.message);
    return staticPosts;
  }

  const dynamicPosts = ((data ?? []) as BlogPostRecord[]).map(recordToPost);
  return [...dynamicPosts, ...staticPosts];
}
