import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/**
 * Everything public is crawlable (including /_next assets, which Google needs to render the pages).
 * /api/ holds the form and verification endpoints, which do not belong in search results.
 * robots.txt is a crawling hint, not access control: private documents are never web-served (private/ksp-documents).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
