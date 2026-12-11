import type { Metadata, Viewport } from "next";
import { DM_Sans, Instrument_Serif, Inter, Manrope } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ScrollRefresh } from "@/components/layout/ScrollRefresh";
import { Intro } from "@/components/experience/Intro";
import { PageTransitions } from "@/components/experience/PageTransitions";
import { NavigationSound } from "@/components/experience/NavigationSound";
import { SmoothScroll } from "@/components/experience/SmoothScroll";
import { PublicOnly } from "@/components/layout/PublicOnly";
import { INTRO_GUARD } from "@/lib/experience";
import { PAGES } from "@/data/seo";
import { OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
  // Inherited display face, not used by the current design: never preloaded (OPT-02).
  preload: false,
});

const ui = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
  // Used by a few components only: loaded on demand rather than preloaded on every page (OPT-02).
  preload: false,
});

const body = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

/** Redesign typeface (HP-01). Neue Haas Grotesk is not licensed for this project, so Inter stands in. */
const brand = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: PAGES.home.title, template: "%s | KSP Investments" },
  description: PAGES.home.description,
  applicationName: SITE_NAME,
  // Search Console / Bing Webmaster Tools: set GOOGLE_SITE_VERIFICATION and/or BING_SITE_VERIFICATION (the token only,
  // from each tool's "HTML tag" method) at build time. Nothing is emitted while they are unset.
  ...((process.env.GOOGLE_SITE_VERIFICATION || process.env.BING_SITE_VERIFICATION) && {
    verification: {
      ...(process.env.GOOGLE_SITE_VERIFICATION && { google: process.env.GOOGLE_SITE_VERIFICATION }),
      ...(process.env.BING_SITE_VERIFICATION && { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } }),
    },
  }),
  // Indexable by default; googleBot hints allow full-size image previews and complete snippets.
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  openGraph: {
    title: PAGES.home.title,
    description: PAGES.home.description,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_GB",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGES.home.title,
    description: PAGES.home.description,
    images: [{ url: OG_IMAGE.url, alt: OG_IMAGE.alt }],
  },
};

export const viewport: Viewport = {
  themeColor: "#181818",
  colorScheme: "light",
};

/**
 * Marks the document as "motion ready" before first paint so GSAP-driven
 * elements can start hidden without a flash. A timeout removes the class
 * if animations never initialise, so content can never stay invisible.
 */
const MOTION_GUARD = `(function(){var d=document.documentElement;if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('motion-ready');setTimeout(function(){d.classList.remove('motion-ready')},6000)})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${ui.variable} ${body.variable} ${brand.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_GUARD }} />
        <script dangerouslySetInnerHTML={{ __html: INTRO_GUARD }} />
      </head>
      <body>
        <PublicOnly>
          <Intro />
          <PageTransitions />
          <NavigationSound />
          <Header />
          <SmoothScroll />
          <ScrollRefresh />
        </PublicOnly>
        {children}
        <PublicOnly>
          <Footer />
        </PublicOnly>
      </body>
    </html>
  );
}
