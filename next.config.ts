import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const securityHeaders = [
  // Prevents the browser from guessing the content type (MIME sniffing attacks)
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  // Blocks the site from being embedded in iframes on other domains (clickjacking)
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  // Forces HTTPS for 2 years, includes subdomains (HSTS)
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  // Controls how much referrer info is sent with requests
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  // Restricts access to browser features (camera, mic, geolocation, etc.)
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  // Enables XSS filtering in older browsers
  {
    key: "X-XSS-Protection",
    value: "1; mode=block",
  },
  // Content Security Policy — restricts where scripts, styles, images, etc. can load from
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // Scripts: self + Next.js inline scripts
      // unsafe-eval only in dev (needed for source maps); removed in production
      `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
      // Styles: self + inline styles (Tailwind/CSS-in-JS needs unsafe-inline)
      "style-src 'self' 'unsafe-inline'",
      // Images: self + Facebook CDN + Google Maps tiles + data URIs
      "img-src 'self' data: https://*.fbcdn.net https://*.facebook.com https://*.googleapis.com https://*.gstatic.com https://maps.gstatic.com",
      // Fonts: self + Google Fonts (used inside Maps iframe)
      "font-src 'self' https://fonts.gstatic.com",
      // API calls: self + visit counter service + Google Maps API
      "connect-src 'self' https://countapi.mileshilliard.com https://*.googleapis.com",
      // No plugins (Flash, etc.)
      "object-src 'none'",
      // Base tag restricted to self
      "base-uri 'self'",
      // Forms only submit to self
      "form-action 'self'",
      // Iframes: allow Google Maps embeds (all google.com subdomains needed)
      "frame-src https://maps.google.com https://www.google.com https://google.com",
      // Prevent this site from being embedded in iframes on other domains
      "frame-ancestors 'none'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  // Removed output:"export" — project now deploys as a Vercel serverless app
  // so API routes (e.g. /api/announcements) can run as serverless functions.
  images: {
    // Facebook CDN (fbcdn.net) and rss.app images used in announcement feeds
    remotePatterns: [
      { protocol: "https", hostname: "**.fbcdn.net" },
      { protocol: "https", hostname: "**.facebook.com" },
    ],
    // 30-day cache for static assets — dramatically reduces re-transformations
    minimumCacheTTL: 2592000,
    // Required in Next.js 16; restrict to the single quality used site-wide
    qualities: [75],
    // Serve WebP (and AVIF where supported) for local optimized images
    formats: ["image/avif", "image/webp"],
    // Tightened breakpoints — remove redundant sizes to cut unique transforms
    // Covers mobile (390), small tablet (640), tablet (768), laptop (1080),
    // desktop (1280), wide (1920) — 6 instead of the 8-entry default
    deviceSizes: [390, 640, 768, 1080, 1280, 1920],
    // Small fixed-dimension images use imageSizes; keep only sizes actually
    // requested by the app: 80px logos, 90/110px portraits, 140px portraits
    imageSizes: [80, 96, 128, 144, 256],
  },
  trailingSlash: true,
  // Local dev: allow requests from LAN IP
  allowedDevOrigins: ["192.168.1.189"],
  async headers() {
    return [
      {
        // Apply security headers to all routes
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;