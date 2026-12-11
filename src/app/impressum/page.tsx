import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { PAGES } from "@/data/seo";
import { LEGAL_DRAFT } from "@/data/legal";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { LegalHero } from "@/components/legal/LegalParts";
import { ImpressumBody } from "@/components/impressum/ImpressumBody";

/** While the legal texts are in draft they are kept out of search results (see data/legal.ts). */
export const metadata: Metadata = { ...pageMetadata(PAGES.impressum), ...(LEGAL_DRAFT && { robots: { index: false, follow: true } }) };

export default function ImpressumPage() {
  return (
    <>
      <JsonLd data={pageSchema(PAGES.impressum)} />
      <main id="main">
        <LegalHero id="impressum-heading" eyebrow="Legal Notice" title="Impressum." description="Corporate identity, registration and contact information for KSP Investments, an investment company registered in Malta." />
        <ImpressumBody />
      </main>
    </>
  );
}
