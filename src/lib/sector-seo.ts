import { PAGES, type PageSeo } from "@/data/seo";
import { INVESTMENT_SECTORS, PUBLISHED_SECTOR_SLUGS } from "@/data/investment-sectors";
import { SECTOR_PAGES } from "@/data/sector-pages";

/** Slugs that have a published sector page with content. */
export const publishedSectorSlugs = () => PUBLISHED_SECTOR_SLUGS.filter((slug) => SECTOR_PAGES[slug] && INVESTMENT_SECTORS.some((s) => s.slug === slug));

/** Page SEO record for a sector page (metadata, JSON-LD breadcrumb Home › Investments › Sector, sitemap). */
export function sectorSeo(slug: string): PageSeo | null {
  const page = SECTOR_PAGES[slug];
  const sector = INVESTMENT_SECTORS.find((s) => s.slug === slug);
  if (!page || !sector || !PUBLISHED_SECTOR_SLUGS.includes(slug)) return null;
  return {
    path: `/investments/${slug}`,
    name: sector.title,
    title: page.seo.title,
    description: page.seo.description,
    updated: "2026-12-10",
    parent: { name: PAGES.investments.name, path: PAGES.investments.path },
  };
}
