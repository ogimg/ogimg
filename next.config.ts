import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  devIndicators: false,
  // Isolate the 404 bundle. Turbopack 16.1.3 otherwise serves two different
  // chunk lists at the same root layout URL during development.
  experimental: { globalNotFound: true },
  // The serverless Chrome is a set of archives that nothing imports, so the
  // build has to be told to ship them with the capture route.
  outputFileTracingIncludes: {
    '/api/capture': ['./node_modules/@sparticuz/chromium/bin/**'],
    // Logos are read by name, which the build cannot follow either.
    '/thesvg/**': ['./node_modules/@thesvg/icons/dist/*.js'],
  },
}

export default nextConfig
