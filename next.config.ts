import type { NextConfig } from "next";

// Static export: the whole app is plain HTML/CSS/JS, so it runs on any host
// (Vercel, Cloudflare Pages, Netlify, or a folder). No server needed.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
