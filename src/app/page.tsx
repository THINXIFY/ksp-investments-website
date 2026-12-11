import { HomeCanonical } from "@/components/seo/HomeCanonical";
import { JsonLd } from "@/components/seo/JsonLd";
import { PAGES } from "@/data/seo";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { HomeHero } from "@/components/home/HomeHero";
import { PerspectiveIntro } from "@/components/home/PerspectiveIntro";
import { InvestmentLandscape } from "@/components/home/InvestmentLandscape";
import { HomeSectors } from "@/components/home/HomeSectors";
import { HomePhilosophy } from "@/components/home/HomePhilosophy";
import { HomeServices } from "@/components/home/HomeServices";
import { HomeApproach } from "@/components/home/HomeApproach";
import { HomeGlobal } from "@/components/home/HomeGlobal";
import { HomePartnerships } from "@/components/home/HomePartnerships";
import { HomeCta } from "@/components/home/HomeCta";
import { ToneBlend } from "@/components/home/ToneBlend";

export const metadata = pageMetadata(PAGES.home);

export default function HomePage() {
  return (
    <>
      <HomeCanonical />
      <JsonLd data={pageSchema(PAGES.home)} />
      <main id="main">
        {/* HP-01 redesign: sections 01–03. */}
        <HomeHero />
        <PerspectiveIntro />
        <InvestmentLandscape />
        {/* HP-02 redesign: sections 04–09. */}
        <HomeSectors />
        <HomePhilosophy />
        <HomeServices />
        <HomeApproach />
        <HomeGlobal />
        <HomePartnerships />
        {/* HP-03A: final CTA. */}
        <HomeCta />
        <ToneBlend />
      </main>
    </>
  );
}
