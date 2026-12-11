import { SplitHero } from "@/components/brand/SplitHero";
import { PARTNER_ENQUIRY, PARTNER_HERO_IMAGE } from "@/data/partnerships-page";

/** 01 Hero: the shared split banner (same composition and height as About, Investments and Services). */
export function PartnersHero() {
  return (
    <SplitHero
      id="partners-hero-heading"
      eyebrow="Our Partnerships"
      lines={["Stronger Connections.", "Greater Possibilities."]}
      description="Building meaningful business relationships that connect expertise, commercial opportunities and shared ambitions across international markets."
      actions={[
        { label: "Become a Partner", href: PARTNER_ENQUIRY },
        { label: "Explore Partnership Opportunities", href: "#opportunities" },
      ]}
      image={PARTNER_HERO_IMAGE}
      tag={{ label: "Partnerships", meta: "Four ways to collaborate" }}
      edgeColor="var(--color-brand-white)"
      headingSize="text-[clamp(1.875rem,0.55rem+3.1vw,3.625rem)]"
      exitMotion
    />
  );
}
