import { CinematicCta } from "@/components/brand/CinematicCta";

/** Final homepage CTA (HP-03A), rendered by the shared cinematic CTA. */
export function HomeCta() {
  return (
    <CinematicCta
      id="contact"
      headingId="contact-heading"
      eyebrow="Connect With Us"
      heading={["New Perspectives.", "Greater Possibilities."]}
      description="Let’s discuss your business interests, investment ideas and potential areas of collaboration."
      primary={{ label: "Get in Touch", href: "/contact" }}
      secondary={{ label: "Explore Our Services", href: "/services" }}
      image={{ src: "/images/contact-cta.jpg", position: "60% 40%" }}
      cinematic
    />
  );
}
