import { JsonLd } from "@/components/seo/JsonLd";
import { PAGES } from "@/data/seo";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { AboutHero } from "@/components/about/AboutHero";
import { AboutIdentity } from "@/components/about/AboutIdentity";
import { AboutDirection } from "@/components/about/AboutDirection";
import { AboutFoundations } from "@/components/about/AboutFoundations";
import { AboutFocus } from "@/components/about/AboutFocus";
import { AboutValues } from "@/components/about/AboutValues";
import { AboutGovernance } from "@/components/about/AboutGovernance";
import { CinematicCta } from "@/components/brand/CinematicCta";

export const metadata = pageMetadata(PAGES.about);

export default function AboutPage() {
  return (
    <>
      <JsonLd data={pageSchema(PAGES.about)} />
      <main id="main">
        <AboutHero />
        <AboutIdentity />
        <AboutDirection />
        <AboutFoundations />
        <AboutFocus />
        <AboutValues />
        <AboutGovernance />
        <CinematicCta
          id="about-cta"
          headingId="about-cta-heading"
          eyebrow="Let's Connect"
          heading={["New Relationships.", "New Business Possibilities."]}
          description="Connect with us to discuss business interests, investment ideas and potential areas of collaboration."
          primary={{ label: "Contact Us", href: "/contact" }}
          secondary={{ label: "Explore Partnerships", href: "/partnerships" }}
          image={{ src: "/images/ab-cta.jpg", position: "55% 45%" }}
          edgeColor="var(--color-brand-white)"
          headingSize="text-[clamp(1.75rem,0.75rem+3.2vw,3.375rem)]"
        />
      </main>
    </>
  );
}
