/** @type {import('next').NextConfig} */

// AI Studio serves the application at the root path.
const isStaticExport =
  process.env.STATIC_EXPORT === "true" || process.env.GITHUB_ACTIONS === "true";
const rawBasePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").trim();
const basePath =
  rawBasePath && rawBasePath !== "/"
    ? `/${rawBasePath.replace(/^\/+|\/+$/g, "")}`
    : "";

const nextConfig = {
  output: isStaticExport ? "export" : "standalone",
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
  trailingSlash: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  ...(!isStaticExport
    ? {
        async headers() {
          return [
            {
              source: "/(.*)",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
                {
                  key: "Permissions-Policy",
                  value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
                },
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=31536000; includeSubDomains",
                },
                {
                  key: "Cross-Origin-Opener-Policy",
                  value: "same-origin-allow-popups",
                },
                { key: "X-DNS-Prefetch-Control", value: "off" },
              ],
            },
            {
              source: "/api/:path*",
              headers: [
                { key: "Cache-Control", value: "no-store, max-age=0" },
                { key: "Pragma", value: "no-cache" },
              ],
            },
          ];
        },
      }
    : {}),
};

export default nextConfig;
