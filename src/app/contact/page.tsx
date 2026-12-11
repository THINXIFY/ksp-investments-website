import { JsonLd } from "@/components/seo/JsonLd";
import { PAGES } from "@/data/seo";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { ContactProvider } from "@/components/contact/ContactProvider";
import { ContactHero } from "@/components/contact/ContactHero";
import { ContactWorkspace } from "@/components/contact/ContactWorkspace";
import { ContactInfo } from "@/components/contact/ContactInfo";
import { ContactFaq } from "@/components/contact/ContactFaq";
import { ContactExplore } from "@/components/contact/ContactExplore";

export const metadata = pageMetadata(PAGES.contact);

export default function ContactPage() {
  return (
    <ContactProvider>
      <JsonLd data={pageSchema(PAGES.contact)} />
      <main id="main">
        <ContactHero />
        <ContactWorkspace />
        <ContactInfo />
        <ContactFaq />
        <ContactExplore />
      </main>
    </ContactProvider>
  );
}
