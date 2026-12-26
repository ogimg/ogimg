/**
 * Site Configuration
 * Central configuration for site metadata, URLs, and external integrations
 */

export const SITE_URL = 'https://ogimg.art' as const

export const SITE_INFO = {
  title: 'ogimg – Open Graph Image Generator',
  description:
    'Design Open Graph images in your browser. Customize a template, preview your link, and export a PNG, JPEG, or WebP for free.',
  url: SITE_URL,
  siteName: 'ogimg',
  openGraphImage: `${SITE_URL}/og-image.png`,
  twitterImage: `${SITE_URL}/og-image.png`,
  favicon: '/favicon.png',
  logo: '/logo.svg',
} as const

export const SOCIAL_LINKS = {
  github: 'https://github.com/ogimg/ogimg',
  githubIssues: 'https://github.com/ogimg/ogimg/issues',
  twitter: 'https://twitter.com/meghtrix',
  author: {
    name: 'Megh Bari',
    url: 'https://github.com/megh-bari',
    twitter: '@meghtrix',
  },
} as const
