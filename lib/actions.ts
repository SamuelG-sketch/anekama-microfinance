"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { createClient } from "@/lib/supabase/server";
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

  const supabase = await createClient();
  const { error } = await supabase.from("loan_applications").update({ status }).eq("id", id);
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

export async function deleteApplication(formData: FormData) {
  if (!isSupabaseConfigured()) return { error: "Supabase is not configured yet." };
  const id = String(formData.get("id") || "");
  if (!id) return { error: "Missing application id." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("loan_applications").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/account");
  revalidatePath("/staff");
  revalidatePath("/admin");
  revalidatePath("/admin/applications");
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
