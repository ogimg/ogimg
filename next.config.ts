import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  devIndicators: false,
  // Isolate the 404 bundle. Turbopack 16.1.3 otherwise serves two different
  // chunk lists at the same root layout URL during development.
  experimental: { globalNotFound: true },
}

export default nextConfig
