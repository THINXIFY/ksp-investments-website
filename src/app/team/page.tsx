import { JsonLd } from "@/components/seo/JsonLd";
import { PAGES } from "@/data/seo";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { TeamHero } from "@/components/team/TeamHero";
import { TeamPhilosophy } from "@/components/team/TeamPhilosophy";
import { TeamMembers } from "@/components/team/TeamMembers";
import { membersOf } from "@/data/team";
import { CinematicCta } from "@/components/brand/CinematicCta";

export const metadata = pageMetadata(PAGES.team);

export default function TeamPage() {
  return (
    <>
      <JsonLd data={pageSchema(PAGES.team)} />
      <main id="main">
        <TeamHero />
        <TeamMembers executives={membersOf("executive")} management={membersOf("management")} />
        <TeamPhilosophy />
        <CinematicCta
          id="team-cta"
          headingId="team-cta-heading"
          eyebrow="Start a Conversation"
          heading={["Great Relationships", "Begin With a Conversation."]}
          description="Connect with us to explore business opportunities, strategic collaboration and shared commercial interests."
          primary={{ label: "Contact Us", href: "/contact" }}
          secondary={{ label: "Explore Partnerships", href: "/partnerships" }}
          image={{ src: "/images/contact-cta.jpg", position: "60% 40%" }}
          edgeColor="var(--color-brand-white)"
          headingSize="text-[clamp(1.75rem,0.75rem+3.2vw,3.375rem)]"
        />
      </main>
    </>
  );
}
