import type { Metadata } from "next";
import { Bricolage_Grotesque, Public_Sans } from "next/font/google";
import { site } from "@/lib/data";
import "./globals.css";

const head = Bricolage_Grotesque({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-head" });
const body = Public_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Anekama Microfinance - Microfinance Solutions",
    template: "%s | Anekama Microfinance",
  },
  description: site.description,
  authors: [{ name: "Anekama Microfinance" }],
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  verification: { google: site.verification },
  openGraph: {
    siteName: "Anekama Microfinance",
    title: "Anekama Microfinance | Quick & Affordable Loans in Uganda",
    description: "Get fast, reliable and affordable loans in Uganda. Business, salary and emergency loans with quick approval. Apply online today.",
    type: "website",
    url: site.url,
    images: [{ url: "/img/anekama.jpg", width: 1200, height: 630 }],
  },
  icons: { icon: "/img/anekama.jpg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${head.variable} ${body.variable}`} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
