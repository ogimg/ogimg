/**
 * Site Configuration
 * Central configuration for site metadata, URLs, and external integrations
 */

export const SITE_URL = 'https://ogimg.art' as const

export const SITE_INFO = {
  title: 'Cooking ogimg – Open Graph Image Generator',
  description:
    'A new editor for the picture people see when they share your link. Free, open source, and on its way.',
  url: SITE_URL,
  siteName: 'ogimg',
  openGraphImage: `${SITE_URL}/og-cooking.png`,
  twitterImage: `${SITE_URL}/og-cooking.png`,
  favicon: '/favicon.png',
  appleIcon: '/apple-icon.png',
  logo: '/logo.svg',
} as const

export const LICENSE = {
  name: 'Apache 2.0',
  url: 'https://github.com/ogimg/ogimg/blob/HEAD/LICENSE',
} as const

export const SOCIAL_LINKS = {
  github: 'https://github.com/ogimg/ogimg',
  githubIssues: 'https://github.com/ogimg/ogimg/issues',
  x: 'https://x.com/ogimg_dev',
  twitter: 'https://twitter.com/meghtrix',
  author: {
    name: 'Megh Bari',
    url: 'https://github.com/megh-bari',
    website: 'https://megh.me',
    twitter: '@meghtrix',
  },
} as const

export const EXTERNAL_TOOLS = [
  {
    name: 'Next.js',
    description: 'React framework with App Router for modern web apps',
    url: 'https://nextjs.org',
    icon: 'NextIcon' as const,
  },
  {
    name: 'Tailwind CSS',
    description: 'Utility-first CSS framework for rapid UI development',
    url: 'https://tailwindcss.com',
    icon: 'TailwindIcon' as const,
  },
  {
    name: 'Vercel',
    description: 'Platform for frontend deployment and hosting',
    url: 'https://vercel.com',
    icon: 'VercelIcon' as const,
  },
] as const

export const FEATURES = [
  'Real-time preview',
  'Multiple templates',
  'Custom fonts & colors',
  'Export as PNG',
  'Responsive design',
  'Dark mode support',
] as const
