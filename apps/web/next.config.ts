import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Produces a self-contained output directory used by the production
  // Docker image — includes only the node_modules that are actually imported,
  // dropping image size from ~400 MB to ~50 MB.
  output: 'standalone',

  // Server-side fetch calls go directly to the NestJS container over the
  // Docker bridge (INTERNAL_API_URL). Client-side calls use the public URL
  // (NEXT_PUBLIC_API_URL) routed through Caddy.
  env: {
    INTERNAL_API_URL: process.env.INTERNAL_API_URL ?? 'http://api:3001/api',
  },
};

export default nextConfig;
