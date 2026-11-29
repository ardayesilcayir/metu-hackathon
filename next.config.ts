import type { NextConfig } from "next";

/** Gömülü ekranların iframe'e alınabileceği kaynaklar: LMS_ALLOWED_ORIGINS (virgülle ayrılmış). */
function frameAncestors(): string {
  const list = (process.env.LMS_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return ["'self'", ...list].join(" ");
}

const nextConfig: NextConfig = {
  // MVP: her sayfa dinamik (çerez/DB okur); cacheComponents kapalı, force-dynamic serbest.
  cacheComponents: false,
  partialPrefetching: false,
  async headers() {
    return [
      {
        // Yalnızca gömülü ekranlar iframe'e alınabilir; izin listesi ortam değişkeninden.
        source: "/embed/:path*",
        headers: [{ key: "Content-Security-Policy", value: `frame-ancestors ${frameAncestors()}` }],
      },
      {
        // Demo videosu: tarayıcıdan (ör. Canva yüklemesi için) çapraz kaynaklı okunabilsin.
        source: "/video/:path*",
        headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
      },
      {
        // Diğer sayfalar hiçbir yerde iframe'e alınamaz.
        source: "/((?!embed|demo-lms|api).*)",
        headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'none'" }],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
