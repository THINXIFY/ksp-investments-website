import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { PAGES } from "@/data/seo";
import { LEGAL_DRAFT, PRIVACY as doc } from "@/data/legal";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { LegalHero } from "@/components/legal/LegalParts";
import { LegalDocument } from "@/components/legal/LegalDocument";

/** While the legal texts are in draft they are kept out of search results (see data/legal.ts). */
export const metadata: Metadata = { ...pageMetadata(PAGES.privacy), ...(LEGAL_DRAFT && { robots: { index: false, follow: true } }) };

export default function PrivacyPolicyPage() {
  return (
    <>
      <JsonLd data={pageSchema(PAGES.privacy)} />
      <main id="main">
        <LegalHero id="privacy-heading" eyebrow={doc.eyebrow} title={doc.title} description={doc.description} />
        <LegalDocument doc={doc} />
      </main>
    </>
  );
}
