"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { site } from "@/lib/data";
import { FacebookIcon, TikTokIcon } from "@/components/Icons";

function NewsletterForm() {
  const [done, setDone] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") || "");
    if (!email.includes("@")) return;
    setDone(true);
  }

  if (done) return <p className="form-success">Thanks. You are on the list.</p>;

  return (
    <form className="newsletter" onSubmit={onSubmit}>
      <input type="email" name="email" placeholder="Your Email Address" required aria-label="Email address" />
      <button type="submit" className="btn btn-gold">Subscribe</button>
    </form>
  );
}

export function SiteFooter() {
  return (
    <footer>
      <div className="footer-container">
        <div className="footer-col">
          <h3>About Anekama</h3>
          <p>Anekama Microfinance Ltd is a leading microfinance institution committed to providing financial solutions with integrity and transparency.</p>
          <div className="social-links">
            <a href={site.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><FacebookIcon /></a>
            <a href={site.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok"><TikTokIcon /></a>
          </div>
        </div>
        <div className="footer-col">
          <h3>Quick links</h3>
          <ul className="footer-links">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/about">About Us</Link></li>
            <li><Link href="/services">Services</Link></li>
            <li><Link href="/calculator">Loan Calculator</Link></li>
            <li><Link href="/team">Our Team</Link></li>
            <li><Link href="/gallery">Gallery</Link></li>
            <li><Link href="/blog">Blog</Link></li>
            <li><Link href="/contact">Contact</Link></li>
            <li><Link href="/login">Sign In</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h3>Services</h3>
          <ul className="footer-links">
            <li><Link href="/services#personal-loans">Personal Loans</Link></li>
            <li><Link href="/services#business-loans">Business Loans</Link></li>
            <li><Link href="/services#emergency-loans">Emergency Loans</Link></li>
            <li><Link href="/services#vehicle-loans">Motor Vehicle Loans</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h3>Newsletter</h3>
          <p>Subscribe to our newsletter for financial tips and updates.</p>
          <NewsletterForm />
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Anekama Microfinance. All rights reserved.</p>
      </div>
    </footer>
  );
}
