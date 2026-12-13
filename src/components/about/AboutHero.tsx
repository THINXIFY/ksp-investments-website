import { SplitHero } from "@/components/brand/SplitHero";

/** About hero: the shared split banner with a framed view of the Valletta harbour from a boardroom. */
export function AboutHero() {
  return (
    <SplitHero
      id="about-hero-heading"
      eyebrow="About Our Company"
      lines={["Purposeful Capital.", "Enduring Business."]}
      description="KSP Investments is a Malta-registered company bringing together capital, commercial insight and business expertise to explore potential across industries and markets."
      captions={[
        { k: "Malta", v: "Registered Company" },
        { k: "Investment", v: "Business Focus" },
        { k: "International", v: "Market Outlook" },
      ]}
      image={{ src: encodeURI("/images/slider/Mediterranean Harbor Boardroom View-1.jpg"), alt: "The Valletta skyline seen across the harbour from a boardroom", position: "60% 38%" }}
      tag={{ label: "Valletta, Malta", meta: "35.9° N · 14.5° E" }}
      exitMotion
    />
  );
}
