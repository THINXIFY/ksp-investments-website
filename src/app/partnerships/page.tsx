import { JsonLd } from "@/components/seo/JsonLd";
import { PAGES } from "@/data/seo";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { PartnersHero } from "@/components/partnerships/PartnersHero";
import { PartnersLogos } from "@/components/partnerships/PartnersLogos";
import { PartnersPhilosophy } from "@/components/partnerships/PartnersPhilosophy";
import { PartnersOpportunities } from "@/components/partnerships/PartnersOpportunities";
import { PartnersValue } from "@/components/partnerships/PartnersValue";
import { PartnersJourney } from "@/components/partnerships/PartnersJourney";
import { CinematicCta } from "@/components/brand/CinematicCta";
import { PARTNER_ENQUIRY } from "@/data/partnerships-page";

export const metadata = pageMetadata(PAGES.partnerships);

export default function PartnershipsPage() {
  return (
    <>
      <JsonLd data={pageSchema(PAGES.partnerships)} />
      <main id="main">
        <PartnersHero />
        <PartnersLogos />
        <PartnersPhilosophy />
        <PartnersOpportunities />
        <PartnersValue />
        <PartnersJourney />
        <CinematicCta
          id="partners-cta"
          headingId="partners-cta-heading"
          eyebrow="Become a Partner"
          heading={["Let's Build Something", "Meaningful Together."]}
          description="Introduce your business, share your ambitions and explore how our interests could align."
          primary={{ label: "Submit a Partnership Enquiry", href: PARTNER_ENQUIRY }}
          secondary={{ label: "Contact Us", href: "/contact" }}
          image={{ src: "/images/team-cta.jpg", position: "55% 50%" }}
          edgeColor="var(--color-brand-white)"
          headingSize="text-[clamp(1.75rem,0.75rem+3.2vw,3.375rem)]"
        />
      </main>
    </>
  );
}
