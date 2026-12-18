"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FileText, Globe, LayoutDashboard, LogOut, Menu, Newspaper, Users, X } from "lucide-react";
import { signOut } from "@/lib/actions";

const navItems = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/applications", label: "Applications", icon: FileText },
  { href: "/admin/posts", label: "Blog posts", icon: Newspaper },
  { href: "/admin/users", label: "Users & roles", icon: Users },
  { href: "/", label: "Public site", icon: Globe },
];

export function AdminNav({ userLabel }: { userLabel: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <aside className="admin-side">
      <div className="admin-bar">
        <Link href="/admin" className="logo" onClick={() => setOpen(false)}>
          Anekama <span>Admin</span>
        </Link>
        <button
          type="button"
          className="admin-menu-btn"
          aria-label={open ? "Close admin menu" : "Open admin menu"}
          aria-expanded={open}
          aria-controls="adminNavDrawer"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open ? <div className="admin-backdrop" aria-hidden="true" onClick={() => setOpen(false)} /> : null}

      <div id="adminNavDrawer" className={open ? "admin-drawer open" : "admin-drawer"}>
        <nav className="admin-links" aria-label="Admin navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "active" : undefined}
                onClick={() => setOpen(false)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="admin-side-foot">
          <p className="admin-user">{userLabel}</p>
          <form action={signOut}>
            <button type="submit" className="admin-signout">
              <LogOut size={18} />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
