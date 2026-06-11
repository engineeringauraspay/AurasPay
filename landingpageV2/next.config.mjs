import config from "./src/config/config.json" with { type: "json" };

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  basePath: config.base_path !== "/" ? config.base_path : "",
  trailingSlash: config.site.trailing_slash,
  output: "standalone",
  async rewrites() {
    return [
      { source: "/features/dashboard", destination: "/dashboard" },
      { source: "/features/plugins", destination: "/plugins" },
      { source: "/features/pos", destination: "/pos" },
    ];
  },
};

export default nextConfig;
