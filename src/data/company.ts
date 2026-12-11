import { BRAND } from "@/config/brand";

/**
 * Corporate facts for the legal pages, derived from config/brand.ts so every page quotes them identically. Only
 * confirmed details are filled in; anything still pending is null and is shown as "to be confirmed" while the legal
 * pages are in draft (see data/legal.ts).
 */
export const COMPANY = {
  brand: BRAND.name,
  legalName: BRAND.legalName,
  registrationNumber: BRAND.registrationNumber,
  jurisdiction: BRAND.jurisdiction,
  /** Implied by the registered name ("Limited"). Further detail (e.g. private / exempt status) is pending confirmation. */
  legalForm: "Limited liability company",
  /** Business classification, distinct from the registered legal form. Implies no licence or regulatory authorisation. */
  classification: "Investment company",
  registry: { name: "Malta Business Registry", url: "https://mbr.mt" },
  website: BRAND.domain,
  url: BRAND.url,
  email: BRAND.contact.email,
  /** Registered office address: pending confirmation. */
  registeredOffice: BRAND.contact.address,
  /** Not confirmed: whether a VAT number, data protection officer or any regulatory authorisation applies. */
  vatNumber: null as string | null,
} as const;

/** Standard corporate introduction, quoted identically across the legal pages. */
export const COMPANY_INTRO = `${COMPANY.legalName} is an investment company registered in ${COMPANY.jurisdiction} under company registration number ${COMPANY.registrationNumber}.`;
