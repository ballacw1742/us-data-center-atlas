/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pure static site — no server-side routes
  // Uncomment `output: 'export'` if you want a fully static export for self-hosting.
  // For Vercel, the default Next.js deployment handles static pages automatically.
  // output: 'export',
  eslint: {
    ignoreDuringBuilds: false,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
