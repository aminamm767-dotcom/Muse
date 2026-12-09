import type { NextConfig } from "next";

// NOTE: `cacheComponents` is intentionally NOT enabled: this app reads a
// local JSON store on every request (force-dynamic pages + API routes), and
// cacheComponents is incompatible with `export const dynamic = "force-dynamic"`.
const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;
