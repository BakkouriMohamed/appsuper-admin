import type { NextConfig } from "next";

// Le repo contient deux sites : sans ça, Next.js prend le dossier parent comme racine.
const root = import.meta.dirname;

const nextConfig: NextConfig = {
  outputFileTracingRoot: root,
  turbopack: {
    root,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
