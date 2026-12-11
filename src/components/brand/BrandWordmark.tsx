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

/** Header logo, linking home. The header is always dark (transparent over dark heroes, obsidian once scrolled). */
export function BrandWordmark({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label={BRAND.homeLabel} className={`inline-flex items-center rounded-lg outline-offset-4 ${className}`}>
      <BrandLogo decorative priority sizes="(min-width: 1024px) 230px, 190px" className="h-[1.875rem] w-auto transition-opacity duration-300 hover:opacity-85 sm:h-[2.125rem] lg:h-9" />
    </Link>
  );
}
