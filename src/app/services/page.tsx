import { JsonLd } from "@/components/seo/JsonLd";
import { PAGES } from "@/data/seo";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { SvHero } from "@/components/services/SvHero";
import { SvExpertise } from "@/components/services/SvExpertise";
import { SvDirectory } from "@/components/services/SvDirectory";
import { SvChallenges } from "@/components/services/SvChallenges";
import { SvNavigatorPanel } from "@/components/services/SvNavigatorPanel";
import { SvAudiences } from "@/components/services/SvAudiences";
import { SvApproach } from "@/components/services/SvApproach";
import { CinematicCta } from "@/components/brand/CinematicCta";

export const metadata = pageMetadata(PAGES.services);

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={pageSchema(PAGES.services)} />
      <main id="main">
        <SvHero />
        <SvExpertise />
        <SvDirectory />
        <SvChallenges />
        <SvNavigatorPanel />
        <SvAudiences />
        <SvApproach />
        <CinematicCta
          id="services-cta"
          headingId="services-cta-heading"
          eyebrow="Start a Conversation"
          heading={["Let's Explore", "What's Possible."]}
          description="Whether you are considering an investment opportunity, developing a business strategy or exploring new markets, start with a conversation."
          primary={{ label: "Contact Us", href: "/contact" }}
          secondary={{ label: "Explore Partnerships", href: "/partnerships" }}
          image={{ src: "/images/svc-cta.jpg", position: "55% 50%" }}
          edgeColor="var(--color-brand-white)"
        />
      </main>
    </>
  );
}
