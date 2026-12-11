import { SplitHero } from "@/components/brand/SplitHero";
import { INV_HERO_IMAGE } from "@/data/investments";
import { INVESTMENT_SECTORS, SECTOR_GROUPS } from "@/data/investment-sectors";

/** 01 Hero: the shared split banner (same composition as About Us) with a financial district at dusk. */
export function InvHero() {
  return (
    <SplitHero
      id="inv-hero-heading"
      eyebrow="Our Investments"
      lines={["Capital With Direction.", "Opportunity With Purpose."]}
      description="Exploring business opportunities across diverse industries, established markets and emerging areas of commercial growth."
      captions={[
        { k: "Diversified", v: "Interests" },
        { k: "International", v: "Markets" },
        { k: "Long-Term", v: "Focus" },
      ]}
      image={INV_HERO_IMAGE}
      tag={{ label: "Investment Perspective", meta: `${INVESTMENT_SECTORS.length} sectors · ${SECTOR_GROUPS.length} categories` }}
      edgeColor="var(--color-brand-white)"
      headingSize="text-[clamp(1.75rem,0.55rem+3.2vw,3.75rem)]"
      exitMotion
    />
  );
}
