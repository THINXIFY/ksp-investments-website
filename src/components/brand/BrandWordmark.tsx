import Image from "next/image";
import Link from "next/link";
import { BRAND, LOGO } from "@/config/brand";

interface BrandLogoProps {
  /** Surface the logo sits on: `dark` (obsidian, petrol, forest) or `light` (porcelain, white). */
  tone?: "dark" | "light";
  /** Sizing: set a height and keep the width automatic so the aspect ratio is preserved. */
  className?: string;
  /** Rendered width hint for responsive image selection. */
  sizes?: string;
  priority?: boolean;
  /** Decorative when a surrounding link or heading already names the company. */
  decorative?: boolean;
}

/** Official KSP Investments logo (BRAND-02), from the central LOGO config. */
export function BrandLogo({ tone = "dark", className = "h-8 w-auto", sizes = "240px", priority = false, decorative = false }: BrandLogoProps) {
  const l = LOGO[tone];
  return <Image src={l.src} alt={decorative ? "" : BRAND.name} width={l.width} height={l.height} sizes={sizes} quality={90} priority={priority} className={className} />;
}

/**
 * Header logo, linking home. `tone` is the surface behind the header: both versions are rendered and cross-fade, so
 * the adaptive header (light glass over light sections) switches without a flash.
 */
export function BrandWordmark({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const size = "h-[1.875rem] w-auto transition-opacity duration-500 sm:h-[2.125rem] lg:h-9";
  return (
    <Link href="/" aria-label={BRAND.homeLabel} className={`relative inline-flex items-center rounded-lg outline-offset-4 transition-opacity duration-300 hover:opacity-85 ${className}`}>
      <BrandLogo decorative priority sizes="(min-width: 1024px) 230px, 190px" className={`${size} ${tone === "light" ? "opacity-0" : "opacity-100"}`} />
      <BrandLogo tone="light" decorative sizes="(min-width: 1024px) 230px, 190px" className={`absolute left-0 top-1/2 -translate-y-1/2 ${size} ${tone === "light" ? "opacity-100" : "opacity-0"}`} />
    </Link>
  );
}
