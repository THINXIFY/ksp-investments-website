import { SplitHero } from "@/components/brand/SplitHero";
import { SV_HERO_IMAGE } from "@/data/services-page";
import { SERVICE_AREAS } from "@/data/services";

/** 01 Hero: the shared split banner (same composition and height as About Us and Investments). */
export function SvHero() {
  return (
    <SplitHero
      id="sv-hero-heading"
      eyebrow="Our Services & Expertise"
      lines={["Expertise That Moves", "Business Forward."]}
      description="Connecting strategic insight, investment expertise and commercial understanding to help businesses explore opportunities and navigate change."
      actions={[
        { label: "Explore Our Services", href: "#services-list" },
        { label: "Find Your Service", href: "/service-navigator" },
      ]}
      image={SV_HERO_IMAGE}
      tag={{ label: "Business Expertise", meta: `${SERVICE_AREAS.length} services · 3 disciplines` }}
      edgeColor="var(--color-brand-white)"
      headingSize="text-[clamp(1.875rem,0.55rem+3.1vw,3.625rem)]"
      exitMotion
    />
  );
}
