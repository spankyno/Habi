import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseOrigin = supabaseUrl ? new URL(supabaseUrl).origin : "";
const supabaseWs = supabaseOrigin.replace("https://", "wss://");

/**
 * CSP ajustada a lo que Habi usa de verdad:
 * - scripts propios (+ inline del tema y de Next)
 * - imágenes del usuario por https o data URL
 * - vídeo solo YouTube sin cookies y Vimeo
 * - conexión solo con Supabase y el tracker propio del autor
 * Todo lo demás, denegado por defecto.
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://aitors-hub-dashboard.asanchezgu.workers.dev",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self'",
  "frame-src https://www.youtube-nocookie.com https://player.vimeo.com https://www.openstreetmap.org https://calendar.google.com https://open.spotify.com https://w.soundcloud.com",
  `connect-src 'self' https://aitors-hub-dashboard.asanchezgu.workers.dev ${supabaseOrigin} ${supabaseWs}`.trim(),
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
        ],
      },
      {
        source: "/:file(og-image.png|icon.svg)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
