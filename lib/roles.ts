import type { Role } from "@/lib/types";

export function homeFor(role: Role | null | undefined) {
  if (role === "admin") return "/admin";
  if (role === "staff") return "/staff";
  return "/account";
}
