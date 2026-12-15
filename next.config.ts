import type { NextConfig } from "next";

const htmlRedirects = [
  ["/index.html", "/"],
  ["/about.html", "/about"],
  ["/services.html", "/services"],
  ["/team.html", "/team"],
  ["/gallery.html", "/gallery"],
  ["/blog.html", "/blog"],
  ["/contact.html", "/contact"],
  ["/calculator.html", "/calculator"],
  ["/staff-login.html", "/login"],
] as const;

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return htmlRedirects.map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    }));
  },
};

export default nextConfig;
