import { JsonLd } from "@/components/seo/JsonLd";
import { PAGES } from "@/data/seo";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { InvHero } from "@/components/investments/InvHero";
import { InvFocus } from "@/components/investments/InvFocus";
import { InvCategories } from "@/components/investments/InvCategories";
import { SectorDirectory } from "@/components/investments/SectorDirectory";
import { InvPhilosophy } from "@/components/investments/InvPhilosophy";
import { InvCriteria } from "@/components/investments/InvCriteria";
import { InvChallenge } from "@/components/investments/InvChallenge";
import { InvApproach } from "@/components/investments/InvApproach";
import { CinematicCta } from "@/components/brand/CinematicCta";
import { InvSectionNav } from "@/components/investments/InvSectionNav";

export const metadata = pageMetadata(PAGES.investments);

export default function InvestmentsPage() {
  return (
    <>
      <JsonLd data={pageSchema(PAGES.investments)} />
      <main id="main">
        <InvSectionNav />
        <InvHero />
        <InvFocus />
        <InvCategories />
        <SectorDirectory />
        <InvPhilosophy />
        <InvCriteria />
        <InvChallenge />
        <InvApproach />
        <CinematicCta
          id="investments-cta"
          headingId="investments-cta-heading"
          eyebrow="Explore Possibilities"
          heading={["The Next Opportunity", "Starts With a Conversation."]}
          description="Introduce your business, asset or commercial opportunity and explore potential areas of mutual interest."
          primary={{ label: "Introduce an Opportunity", href: "/contact?type=investment#enquiry-form" }}
          secondary={{ label: "Contact Us", href: "/contact" }}
          image={{ src: "/images/inv-cta.jpg", position: "55% 50%" }}
          edgeColor="var(--color-brand-white)"
          headingSize="text-[clamp(1.75rem,0.75rem+3.2vw,3.375rem)]"
        />
      </main>
    </>
  );
}
