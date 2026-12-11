import type { MetadataRoute } from "next";
import { PAGE_LIST } from "@/data/seo";
import { LEGAL_DRAFT } from "@/data/legal";
import { sitemapUrl } from "@/lib/seo";
import { publishedSectorSlugs, sectorSeo } from "@/lib/sector-seo";

/** One canonical URL per public page (query-string variants are canonicalised to these and deliberately not listed). */
export default function sitemap(): MetadataRoute.Sitemap {
  const sectors = publishedSectorSlugs()
    .map((slug) => sectorSeo(slug))
    .filter((p): p is NonNullable<typeof p> => !!p);
  // Draft legal pages are noindex, so they stay out of the sitemap until approved (see data/legal.ts).
  const legal = new Set(["/impressum", "/privacy-policy", "/terms-and-conditions"]);
  const pages = LEGAL_DRAFT ? PAGE_LIST.filter((p) => !legal.has(p.path)) : PAGE_LIST;
  return [...pages, ...sectors].map((p) => ({ url: sitemapUrl(p.path), lastModified: p.updated }));
}
