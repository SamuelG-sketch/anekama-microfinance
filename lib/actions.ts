"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { homeFor } from "@/lib/roles";
import type { ApplicationStatus, LoanType, Role } from "@/lib/types";

const loanTypes = new Set<LoanType>(["personal", "business", "emergency"]);
const statuses = new Set<ApplicationStatus>(["submitted", "in_review", "approved", "declined"]);
const roles = new Set<Role>(["customer", "staff", "admin"]);

export async function signIn(formData: FormData) {
  if (!isSupabaseConfigured()) return { error: "Supabase is not configured yet." };
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  if (!email || !password) return { error: "Enter your email and password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user!.id).single();
  redirect(homeFor(profile?.role));
}

export async function signUp(formData: FormData) {
  if (!isSupabaseConfigured()) return { error: "Supabase is not configured yet." };
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  const fullName = String(formData.get("full_name") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  if (!fullName || !email || password.length < 6) {
    return { error: "Enter your name, email, and a password of at least 6 characters." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, phone } },
  });
  if (error) return { error: error.message };
  if (!data.session) {
    return { message: "Account created. Confirm your email if asked, then sign in." };
  }
  redirect("/account");
}

export async function signOut() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}

export async function submitApplication(formData: FormData) {
  if (!isSupabaseConfigured()) return { error: "Supabase is not configured yet." };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const loanType = String(formData.get("loan_type") || "") as LoanType;
  const amount = Number(formData.get("amount"));
  const term = Number(formData.get("term_months"));
  const purpose = String(formData.get("purpose") || "").trim();
  const fullName = String(formData.get("full_name") || "").trim();
  const phone = String(formData.get("phone") || "").trim();

  if (!loanTypes.has(loanType) || !fullName || !purpose || !(amount > 0) || !(term > 0)) {
    return { error: "Enter a loan type, amount, term, and what the loan is for." };
  }

  const { error } = await supabase.from("loan_applications").insert({
    user_id: user.id,
    full_name: fullName,
    email: user.email,
    phone: phone || null,
    loan_type: loanType,
    amount,
    term_months: term,
    purpose,
    status: "submitted",
  });
  if (error) return { error: error.message };
  revalidatePath("/account");
  revalidatePath("/admin");
  revalidatePath("/admin/applications");
  revalidatePath("/staff");
  redirect("/account");
}

export async function updateApplicationStatus(formData: FormData) {
  if (!isSupabaseConfigured()) return { error: "Supabase is not configured yet." };
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "") as ApplicationStatus;
  if (!id || !statuses.has(status)) return { error: "Choose a valid status." };

  const session = await requireRole(["staff", "admin"]);
  const { error } = await session.supabase.from("loan_applications").update({ status }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/staff");
  revalidatePath("/admin");
  revalidatePath("/admin/applications");
  revalidatePath("/account");
  return { ok: true };
}

export async function updateUserRole(formData: FormData) {
  if (!isSupabaseConfigured()) return { error: "Supabase is not configured yet." };
  const id = String(formData.get("id") || "");
  const role = String(formData.get("role") || "") as Role;
  if (!id || !roles.has(role)) return { error: "Choose a valid role." };

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ role }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/users");
  revalidatePath("/admin");
  return { ok: true };
}

export async function createPost(
  _previousState: { ok: boolean; error: string; message: string },
  formData: FormData,
) {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase is not configured yet.", message: "" };
  }

  const title = String(formData.get("title") || "").trim();
  const excerpt = String(formData.get("excerpt") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const category = String(formData.get("category") || "").trim();
  const imageUrl = String(formData.get("image_url") || "").trim();
  const imageFile = formData.get("image_file");
  const alt = String(formData.get("alt") || "").trim();
  const publishedAt = String(formData.get("published_at") || "").trim();

  if (!title || !excerpt || !content || !category || !alt || !publishedAt) {
    return { ok: false, error: "Complete every post field.", message: "" };
  }
  if (
    title.length > 160
    || excerpt.length > 500
    || content.length > 50000
    || category.length > 80
    || imageUrl.length > 2048
    || alt.length > 200
  ) {
    return { ok: false, error: "One or more fields are too long.", message: "" };
  }
  const parsedDate = new Date(`${publishedAt}T00:00:00Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(publishedAt)
    || Number.isNaN(parsedDate.valueOf())
    || parsedDate.toISOString().slice(0, 10) !== publishedAt
  ) {
    return { ok: false, error: "Choose a valid publication date.", message: "" };
  }

  const session = await requireRole(["admin"]);
  let finalImageUrl = imageUrl;

  if (imageFile instanceof File && imageFile.size > 0) {
    if (!imageFile.type.startsWith("image/")) {
      return { ok: false, error: "Choose a valid image file.", message: "" };
    }
    if (imageFile.size > 5 * 1024 * 1024) {
      return { ok: false, error: "The image must be 5 MB or smaller.", message: "" };
    }

    const extension = imageFile.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `blog/${session.user.id}/${randomUUID()}.${extension}`;
    const { error: uploadError } = await session.supabase.storage
      .from("blog-images")
      .upload(path, imageFile, {
        cacheControl: "3600",
        contentType: imageFile.type,
        upsert: false,
      });

    if (uploadError) {
      return { ok: false, error: `Image upload failed: ${uploadError.message}`, message: "" };
    }

    finalImageUrl = session.supabase.storage.from("blog-images").getPublicUrl(path).data.publicUrl;
  } else if (!imageUrl) {
    return { ok: false, error: "Upload an image or enter an image URL.", message: "" };
  } else if (!imageUrl.startsWith("/") && !/^https?:\/\//i.test(imageUrl)) {
    return { ok: false, error: "Use a site path or an http(s) image URL.", message: "" };
  }

  const { error } = await session.supabase.from("posts").insert({
    title,
    excerpt,
    content,
    category,
    reading_time: Math.max(1, Math.ceil(content.split(/\s+/).length / 220)),
    image_url: finalImageUrl,
    alt,
    published_at: publishedAt,
    created_by: session.user.id,
  });

  if (error) return { ok: false, error: error.message, message: "" };

  revalidatePath("/blog");
  revalidatePath("/");
  revalidatePath("/admin/posts");
  return { ok: true, error: "", message: "Post added successfully." };
}

export async function deleteApplication(formData: FormData) {
  if (!isSupabaseConfigured()) return { error: "Supabase is not configured yet." };
  const id = String(formData.get("id") || "");
  if (!id) return { error: "Missing application id." };

  const session = await requireRole(["customer", "admin"]);

  const { error } = await session.supabase.from("loan_applications").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/account");
  revalidatePath("/staff");
  revalidatePath("/admin");
  revalidatePath("/admin/applications");
  return { ok: true };
}

export async function deletePost(formData: FormData) {
  if (!isSupabaseConfigured()) return { error: "Supabase is not configured yet." };
  const id = String(formData.get("id") || "");
  if (!id) return { error: "Missing post id." };

  const session = await requireRole(["admin"]);
  const { data: post, error: lookupError } = await session.supabase
    .from("posts")
    .select("image_url")
    .eq("id", id)
    .single();

  if (lookupError) return { error: lookupError.message };

  const { error } = await session.supabase.from("posts").delete().eq("id", id);
  if (error) return { error: error.message };

  let storageError = "";
  if (post?.image_url && /^https?:\/\//i.test(post.image_url)) {
    if (URL.canParse(post.image_url)) {
      const url = new URL(post.image_url);
      const marker = "/blog-images/";
      const markerIndex = url.pathname.indexOf(marker);
      if (markerIndex >= 0) {
        const path = url.pathname.slice(markerIndex + marker.length);
        const { error: removeError } = await session.supabase.storage
          .from("blog-images")
          .remove([path]);
        if (removeError) storageError = removeError.message;
      }
    } else storageError = "The uploaded image URL could not be parsed.";
  }

  revalidatePath("/blog");
  revalidatePath("/");
  revalidatePath("/admin/posts");
  if (storageError) {
    return { error: `Post deleted, but the uploaded image could not be removed: ${storageError}` };
  }
  return { ok: true };
}

export async function deleteUser(formData: FormData) {
  if (!isSupabaseConfigured()) return { error: "Supabase is not configured yet." };
  const id = String(formData.get("id") || "");
  if (!id) return { error: "Missing user id." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  if (id === user.id) return { error: "You cannot delete your own account." };

  const { error } = await supabase.rpc("admin_delete_user", { target_user_id: id });
  if (error) return { error: error.message };

  revalidatePath("/admin/users");
  revalidatePath("/admin/applications");
  revalidatePath("/admin");
  revalidatePath("/staff");
  return { ok: true };
}
