"use client";

import { useActionState } from "react";
import { createPost } from "@/lib/actions";

const initialState = { ok: false, error: "", message: "" };

export function PostForm() {
  const [state, formAction, pending] = useActionState(createPost, initialState);

  return (
    <form action={formAction} className="form-card">
      <h3>Add a blog post</h3>
      <p className="lede" style={{ marginBottom: 18 }}>
        Add a title, article summary, and image. New posts appear on the public blog immediately.
      </p>

      {state.error ? <p className="form-error">{state.error}</p> : null}
      {state.ok ? <p className="form-success">{state.message}</p> : null}

      <div className="form-group">
        <label htmlFor="post-title">Title</label>
        <input id="post-title" name="title" required maxLength={160} />
      </div>
      <div className="form-group">
        <label htmlFor="post-excerpt">Excerpt</label>
        <textarea id="post-excerpt" name="excerpt" required maxLength={500} />
        <small className="form-help">A short 2–3 line summary shown on the blog grid.</small>
      </div>
      <div className="form-group">
        <label htmlFor="post-category">Category</label>
        <input id="post-category" name="category" required maxLength={80} placeholder="Financial Guidance" />
      </div>
      <div className="form-group">
        <label htmlFor="post-content">Full article</label>
        <textarea id="post-content" name="content" required maxLength={50000} />
        <small className="form-help">Use blank lines for paragraphs, “## ” for headings, and “- ” for bullet points.</small>
      </div>
      <div className="form-group">
        <label htmlFor="post-image-file">Upload an image from your device</label>
        <input id="post-image-file" name="image_file" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml" />
        <small className="form-help">JPEG, PNG, WebP, GIF, or SVG. Maximum 5 MB.</small>
      </div>
      <div className="form-group">
        <label htmlFor="post-image">Or use an image URL</label>
        <input id="post-image" name="image_url" maxLength={2048} placeholder="https://..." />
        <small className="form-help">Use either an uploaded file or an image URL.</small>
      </div>
      <div className="form-group">
        <label htmlFor="post-alt">Image description</label>
        <input id="post-alt" name="alt" required maxLength={200} />
      </div>
      <div className="form-group">
        <label htmlFor="post-date">Publication date</label>
        <input id="post-date" name="published_at" type="date" required />
      </div>

      <button type="submit" className="btn btn-green" disabled={pending}>
        {pending ? "Adding post..." : "Add post"}
      </button>
    </form>
  );
}
