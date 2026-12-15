import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { homeFor } from "@/lib/roles";
import type { Profile, Role } from "@/lib/types";

export { homeFor };

export async function getSession() {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  return { user, profile: profile as Profile | null, supabase };
}

export async function requireRole(allowed: Role[]) {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const role = session.profile?.role;
  if (!role) redirect("/login");
  if (!allowed.includes(role)) redirect(homeFor(role));
  return session;
}
