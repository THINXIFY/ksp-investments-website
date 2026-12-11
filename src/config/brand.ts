/**
 * Corporate identity for KSP Investments: the single source for the header, footer, page copy that names the company,
 * SEO metadata and structured data.
 *
 * Confirmed by the company (BRAND-01): name, legal name, registration number, jurisdiction, website and email.
 * Anything else stays null until it is confirmed: the interface hides null fields. In particular the registered office
 * address is not published yet; the public registry extract notes the address on file may not be current.
 *
 * Registration in Malta does not by itself authorise regulated financial services. Do not describe licensed or
 * regulated activities anywhere on the site unless an authorisation is confirmed and added here.
 */
export const BRAND = {
  /** Brand name used in the wordmark and in copy. */
  name: "KSP Investments",
  /** Short form, for tight spaces. */
  shortName: "KSP",
  /** Wordmark parts as text (alt text, emails, the oversized footer signature). The visual mark is LOGO below. */
  wordmark: { primary: "KSP", secondary: "Investments" },
  legalName: "KSP INVESTMENTS (EUROPE) LIMITED",
  /** Malta Business Registry company number. */
  registrationNumber: "C 96886",
  jurisdiction: "Malta",
  /** ISO 3166-1 country code of the jurisdiction (structured data). */
  countryCode: "MT",
  /** Canonical origin, no trailing slash. */
  url: "https://ksp-investments.com",
  domain: "ksp-investments.com",
  /** Line under the wordmark. Leave empty to hide it. */
  descriptor: "",
  /** One-line positioning used in the footer. Descriptive only: no history, figures or credentials. */
  intro: "A Malta-registered company bringing investment thinking, commercial insight and business expertise to opportunities across industries and markets.",
  contact: {
    email: "info@ksp-investments.com" as string | null,
    /** Registered office, as recorded with the Malta Business Registry. */
    address: ["Office 20, Verdala Business Centre", "Level 1, LM Complex, Brewery Street", "Zone 3, Central Business District", "Birkirkara CBD 3040", "Malta"] as readonly string[] | null,
    /** Pending confirmation. */
    phone: null as string | null,
  },
  /** Accessible name of the home link. */
  homeLabel: "KSP Investments, home",
  /** True while the typographic wordmark stands in for the official logo. */
  provisional: true,
} as const;

/** "Registered in Malta · Company No. C 96886", for the footer and contact page. */
export const REGISTRATION_LINE = `Registered in ${BRAND.jurisdiction} · Company No. ${BRAND.registrationNumber}`;

/**
 * Official logo files (BRAND-02), generated from the original logo files (no longer in the repository) by trimming transparent padding and scaling to
 * 240px tall. The dark-background version has the soft glow of the source file removed so it stays crisp.
 * Use `dark` on obsidian / petrol / forest surfaces and `light` on porcelain and white.
 */
export const LOGO = {
  dark: { src: "/brand/ksp-logo-dark.png", width: 1507, height: 240 },
  light: { src: "/brand/ksp-logo-light.png", width: 1481, height: 240 },
} as const;
