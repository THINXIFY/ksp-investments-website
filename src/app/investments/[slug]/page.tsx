import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { INVESTMENT_SECTORS } from "@/data/investment-sectors";
import { SECTOR_PAGES } from "@/data/sector-pages";
import { publishedSectorSlugs, sectorSeo } from "@/lib/sector-seo";
import { SectorHero } from "@/components/sectors/SectorHero";
import { SectorOverview } from "@/components/sectors/SectorOverview";
import { SectorAreas } from "@/components/sectors/SectorAreas";
import { SectorCta } from "@/components/sectors/SectorCta";

/**
 * Published sectors are prerendered; any other slug is rendered on request and answered by notFound() below with a
 * genuine 404. (Using `dynamicParams = false` instead served the prebuilt 404 document for this route, which did not
 * match the route on the client and caused a hydration error.)
 */
export const dynamicParams = true;

export function generateStaticParams() {
  return publishedSectorSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const seo = sectorSeo(slug);
  return seo ? pageMetadata(seo) : {};
}

export default async function SectorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const seo = sectorSeo(slug);
  const page = SECTOR_PAGES[slug];
  const sector = INVESTMENT_SECTORS.find((s) => s.slug === slug);
  if (!seo || !page || !sector) notFound();

  return (
    <>
      <JsonLd data={pageSchema(seo)} />
      <main id="main">
        <SectorHero slug={slug} />
        <SectorOverview slug={slug} />
        <SectorAreas slug={slug} />
        <SectorCta slug={slug} />
      </main>
    </>
  );
}
