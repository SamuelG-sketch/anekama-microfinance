import type { MetadataRoute } from "next";
import { site } from "@/lib/data";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/staff", "/account", "/apply"],
      },
    ],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
