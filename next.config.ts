import type { NextConfig } from "next";

// One value per build: it names the offline cache, so a new version replaces the old one.
process.env.SIKAI_BUILD ??= Date.now().toString(36);

const config: NextConfig = {
  env: { NEXT_PUBLIC_BUILD: process.env.SIKAI_BUILD },
  poweredByHeader: false,
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Lets phones on the same Wi-Fi open the development server, e.g. DEV_ORIGINS=192.168.1.20
  allowedDevOrigins: process.env.DEV_ORIGINS?.split(",").map((s) => s.trim()).filter(Boolean),
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};
export default config;
