/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Performance optimizations
  compress: true,
  poweredByHeader: false,
  // swcMinify is enabled by default in Next.js 15+
}

module.exports = nextConfig

