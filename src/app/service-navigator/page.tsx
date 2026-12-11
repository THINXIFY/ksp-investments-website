import { JsonLd } from "@/components/seo/JsonLd";
import { PAGES } from "@/data/seo";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { ServiceNavigator } from "@/components/navigator/ServiceNavigator";

export const metadata = pageMetadata(PAGES.navigator);

export default function ServiceNavigatorPage() {
  return (
    <>
      <JsonLd data={pageSchema(PAGES.navigator)} />
      <main id="main">
        <ServiceNavigator />
      </main>
    </>
  );
}
