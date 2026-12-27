import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  serverExternalPackages: ["pg"],
  // Старые адреса итогов (/tests/1/2) из закладок и ярлыков.
  async redirects() {
    return [
      { source: "/tests/:course(\\d+)", destination: "/tests/itog/:course", permanent: false },
      { source: "/tests/:course(\\d+)/:section(\\d+)", destination: "/tests/itog/:course/:section", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default config;
