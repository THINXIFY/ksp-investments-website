import type { NextConfig } from "next";

/**
 * Repeat-visit caching for static media. The HTML is prerendered and revalidated by the app; these files change rarely
 * and are renamed when replaced, so a day of freshness plus a week of stale-while-revalidate is safe and removes the
 * per-image revalidation round trip (public/ files otherwise answer `max-age=0`).
 */
const STATIC_MEDIA_CACHE = "public, max-age=86400, stale-while-revalidate=604800";

const isProd = process.env.NODE_ENV === "production";

/**
 * Content Security Policy (OPT-01). Everything is served from this origin: self-hosted fonts (next/font), local images,
 * same-origin API routes and no third-party scripts, frames or trackers.
 * - script-src needs 'unsafe-inline' because the pages are statically generated: Next.js streams its router payload in
 *   inline scripts and the layout has two small first-paint scripts (motion and intro guards). Nonces would force every
 *   page to render dynamically. No external script source is allowed.
 * - 'unsafe-eval' is only added in development (React's dev tooling needs it).
 * - style-src 'unsafe-inline' covers the inline style attributes used by components and next/font.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${isProd ? "" : " ws: wss:"}`,
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "frame-src 'none'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  // Legacy clickjacking protection for older browsers; modern ones use frame-ancestors above.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // HTTPS-only for a year once live. Browsers ignore it on plain-HTTP localhost.
  ...(isProd ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }] : []),
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // Optimised images default to a 4 h lifetime; a week avoids re-fetching them on every visit.
    minimumCacheTTL: 604800,
  },
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      { source: "/images/:path*", headers: [{ key: "Cache-Control", value: STATIC_MEDIA_CACHE }] },
      { source: "/icons/:path*", headers: [{ key: "Cache-Control", value: STATIC_MEDIA_CACHE }] },
      { source: "/brand/:path*", headers: [{ key: "Cache-Control", value: STATIC_MEDIA_CACHE }] },
      { source: "/og/:path*", headers: [{ key: "Cache-Control", value: STATIC_MEDIA_CACHE }] },
    ];
  },
};

export default nextConfig;
