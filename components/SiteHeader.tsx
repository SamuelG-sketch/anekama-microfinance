"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import type { Role } from "@/lib/types";
import { homeFor } from "@/lib/roles";

function NavLink({ href, children, onClick }: { href: string; children: React.ReactNode; onClick?: () => void }) {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link href={href} className={active ? "active" : undefined} onClick={onClick}>
      {children}
    </Link>
  );
}

export function SiteHeader({ role }: { role?: Role | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [companyOpen, setCompanyOpen] = useState(false);
  const solid = pathname !== "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  function close() {
    setOpen(false);
    setServicesOpen(false);
    setCompanyOpen(false);
  }

  return (
    <nav id="navbar" className={solid || scrolled ? "solid" : undefined} aria-label="Main">
      <div className="nav-container">
        <Link href="/" className="logo">
          Anekama <span>Microfinance</span>
        </Link>
        <button
          className="mobile-menu-btn"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <ul className={open ? "nav-links open" : "nav-links"} id="navLinks">
          <li>
            <NavLink href="/" onClick={close}>Home</NavLink>
          </li>
          <li>
            <NavLink href="/about" onClick={close}>About</NavLink>
          </li>
          <li className={servicesOpen ? "dropdown open" : "dropdown"}>
            <a
              href="/services"
              aria-haspopup="true"
              onClick={(event) => {
                if (window.innerWidth <= 820) {
                  event.preventDefault();
                  setServicesOpen((value) => !value);
                }
              }}
            >
              Services <ChevronDown size={14} />
            </a>
            <ul className="dropdown-menu">
              <li><Link href="/services" onClick={close}>All Services</Link></li>
              <li><Link href="/services#personal-loans" onClick={close}>Personal Loans</Link></li>
              <li><Link href="/services#business-loans" onClick={close}>Business Loans</Link></li>
              <li><Link href="/services#emergency-loans" onClick={close}>Emergency Loans</Link></li>
            </ul>
          </li>
          <li className={companyOpen ? "dropdown open" : "dropdown"}>
            <a
              href="/team"
              aria-haspopup="true"
              onClick={(event) => {
                if (window.innerWidth <= 820) {
                  event.preventDefault();
                  setCompanyOpen((value) => !value);
                }
              }}
            >
              Company <ChevronDown size={14} />
            </a>
            <ul className="dropdown-menu">
              <li><Link href="/gallery" onClick={close}>Gallery</Link></li>
              <li><Link href="/team" onClick={close}>Our Team</Link></li>
              <li><Link href={role ? homeFor(role) : "/login"} onClick={close}>{role ? "Your account" : "Sign in"}</Link></li>
            </ul>
          </li>
          <li><NavLink href="/calculator" onClick={close}>Calculator</NavLink></li>
          <li><NavLink href="/blog" onClick={close}>Blog</NavLink></li>
          <li><NavLink href="/contact" onClick={close}>Contact</NavLink></li>
        </ul>
      </div>
    </nav>
  );
}
