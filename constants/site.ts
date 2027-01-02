/**
 * Site Configuration
 * Central configuration for site metadata, URLs, and external integrations
 */

export const SITE_URL = 'https://ogimg.dev' as const

export const SITE_INFO = {
  title: 'ogimg – Open Graph Image Generator',
  description:
    'Design Open Graph images on a real canvas in your browser. Add text, screenshots and dithered backdrops, then export for free. No account.',
  url: SITE_URL,
  siteName: 'ogimg',
  openGraphImage: `${SITE_URL}/og-image.png`,
  twitterImage: `${SITE_URL}/og-image.png`,
  favicon: '/favicon.png',
  appleIcon: '/apple-icon.png',
  logo: '/logo.svg',
} as const

/** Shown in the footer once there is an address to write to. */
export const CONTACT_EMAIL: string = ''

export const LICENSE = {
  name: 'Apache 2.0',
  url: 'https://github.com/ogimg/ogimg/blob/HEAD/LICENSE',
} as const

/** Every license of other people's work that ogimg ships, word for word. */
export const NOTICES_URL =
  'https://github.com/ogimg/ogimg/blob/HEAD/THIRD_PARTY_NOTICES.md'

export const SOCIAL_LINKS = {
  github: 'https://github.com/ogimg/ogimg',
  githubIssues: 'https://github.com/ogimg/ogimg/issues',
  x: 'https://x.com/ogimg_dev',
  author: {
    name: 'Megh Bari',
    url: 'https://github.com/megh-bari',
    website: 'https://meghtrix.vercel.app',
    twitter: '@meghtrix',
    x: 'https://x.com/meghtrix',
    email: 'meghbari01@gmail.com',
  },
} as const
