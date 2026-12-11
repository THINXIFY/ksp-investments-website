import { SplitHero } from "@/components/brand/SplitHero";

/** 01 Hero: the shared split banner (same composition and height as About, Investments, Services and Partners). */
export function TeamHero() {
  return (
    <SplitHero
      id="team-hero-heading"
      eyebrow="Our People"
      lines={["Experienced Minds.", "Shared Ambitions."]}
      description="Bringing together diverse business perspectives, strategic thinking and complementary expertise with a shared focus on long-term commercial value."
      image={{ src: "/images/team-hero.webp", alt: "An executive boardroom with a long marble table overlooking a harbour city at dusk", position: "62% 50%" }}
      tag={{ label: "Leadership", meta: "Executive & management team" }}
      edgeColor="var(--color-brand-porcelain)"
      headingSize="text-[clamp(1.875rem,0.55rem+3.1vw,3.625rem)]"
      exitMotion
    />
  );
}
