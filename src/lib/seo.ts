import type { Metadata } from "next";
import { BRAND, LOGO } from "@/config/brand";
import { PAGES, SITE_ALT_NAME, SITE_SLOGAN, type PageSeo } from "@/data/seo";

export const SITE_URL = BRAND.url;
export const SITE_NAME = BRAND.name;

/** 1200 x 630 social-sharing image with the official logo (public/og, BRAND-02). Relative: resolved against metadataBase. */
export const OG_IMAGE = {
  url: "/og/ksp-investments-og.jpg",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME}: ${SITE_SLOGAN}`,
  type: "image/jpeg",
} as const;

/** Canonical absolute URL. The preferred home URL is `https://ksp-investments.com/` (with the trailing slash). */
export const abs = (path: string) => `${SITE_URL}${path}`;

/** Complete per-page metadata: title, description, canonical, Open Graph and Twitter. Pages replace (not merge) the layout's openGraph, so each carries everything it needs. */
export function pageMetadata(page: PageSeo): Metadata {
  // Next.js normalises the root canonical / og:url to "https://ksp-investments.com" (no slash). The preferred home URL keeps the
  // slash, so for "/" those two tags come from <HomeCanonical /> instead (see components/seo/HomeCanonical.tsx).
  const home = page.path === "/";
  return {
    title: { absolute: page.title },
    description: page.description,
    ...(!home && { alternates: { canonical: abs(page.path) } }),
    openGraph: {
      title: page.title,
      description: page.description,
      ...(!home && { url: abs(page.path) }),
      siteName: SITE_NAME,
      type: "website",
      locale: "en_GB",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
      images: [{ url: OG_IMAGE.url, alt: OG_IMAGE.alt }],
    },
  };
}

// ----- JSON-LD (schema.org). Only confirmed corporate facts (config/brand.ts) plus the official logo: no ratings,
// reviews, awards, licences, financial figures, founding date or street address until confirmed. The Organization and WebSite entities are defined
// once, on the home page; every other page refers to them by @id, so there is never a second or conflicting Organization.

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

const organization = {
  "@type": "Organization",
  "@id": ORG_ID,
  name: SITE_NAME,
  alternateName: SITE_ALT_NAME,
  legalName: BRAND.legalName,
  url: abs("/"),
  logo: { "@type": "ImageObject", url: `${SITE_URL}${LOGO.light.src}`, width: LOGO.light.width, height: LOGO.light.height },
  image: `${SITE_URL}${OG_IMAGE.url}`,
  description: PAGES.home.description,
  ...(BRAND.contact.email && { email: BRAND.contact.email }),
  address: { "@type": "PostalAddress", addressCountry: BRAND.countryCode },
  identifier: [{ "@type": "PropertyValue", propertyID: "Malta Business Registry company number", value: BRAND.registrationNumber }],
  ...(BRAND.contact.email && { contactPoint: { "@type": "ContactPoint", contactType: "general enquiries", email: BRAND.contact.email, availableLanguage: ["English"] } }),
};

const website = {
  "@type": "WebSite",
  "@id": SITE_ID,
  url: abs("/"),
  name: SITE_NAME,
  alternateName: SITE_ALT_NAME,
  description: PAGES.home.description,
  inLanguage: "en",
  publisher: { "@id": ORG_ID },
};

const webPage = (page: PageSeo) => ({
  "@type": page.kind ?? "WebPage",
  "@id": `${abs(page.path)}#webpage`,
  url: abs(page.path),
  name: page.title,
  description: page.description,
  inLanguage: "en",
  dateModified: page.updated,
  isPartOf: { "@id": SITE_ID },
  ...(page.path === "/" ? { about: { "@id": ORG_ID } } : { breadcrumb: { "@id": `${abs(page.path)}#breadcrumb` } }),
});

const breadcrumb = (page: PageSeo) => ({
  "@type": "BreadcrumbList",
  "@id": `${abs(page.path)}#breadcrumb`,
  itemListElement: [
    { "@type": "ListItem", position: 1, name: PAGES.home.name, item: abs("/") },
    ...(page.parent
      ? [
          { "@type": "ListItem", position: 2, name: page.parent.name, item: abs(page.parent.path) },
          { "@type": "ListItem", position: 3, name: page.name, item: abs(page.path) },
        ]
      : [{ "@type": "ListItem", position: 2, name: page.name, item: abs(page.path) }]),
  ],
});

/** Structured data for one page. Home: Organization + WebSite + WebPage. Inner pages: WebPage + BreadcrumbList (referencing the home entities). */
export function pageSchema(page: PageSeo) {
  const home = page.path === "/";
  return {
    "@context": "https://schema.org",
    "@graph": home ? [organization, website, webPage(page)] : [webPage(page), breadcrumb(page)],
  };
}

export const sitemapUrl = (path: string) => abs(path);
