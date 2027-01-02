import { SPONSORS_LINKS } from './constant'
import { CONTACT_EMAIL, LICENSE, SITE_URL, SOCIAL_LINKS } from './site'

export type SiteLink = {
  label: string
  href: string
  /** One plain sentence for people and machines that read the index. */
  about: string
}

export const productLinks: SiteLink[] = [
  {
    label: 'Editor',
    href: '/editor',
    about:
      'The canvas. Start from a link, a picture, a template or nothing, and export a PNG, JPEG or WebP.',
  },
  {
    label: 'Features',
    href: '/#features',
    about: 'What the tools do, running live on the landing page.',
  },
  {
    label: 'Templates',
    href: '/#templates',
    about: 'Finished designs that open in the editor, every layer editable.',
  },
  {
    label: 'Showcase',
    href: '/showcase',
    about: 'Link cards that people made with ogimg, and their sites.',
  },
  {
    label: 'Projects',
    href: '/projects',
    about: 'The designs saved in this browser.',
  },
  {
    label: 'Questions',
    href: '/#faq',
    about: 'Sizes, storage, licensing and how to add the image to a site.',
  },
  {
    label: 'Changelog',
    href: '/changelog',
    about: 'What is new, month by month, in plain words.',
  },
]

export const projectLinks: SiteLink[] = [
  {
    label: 'About',
    href: '/about',
    about: 'Why ogimg exists, what it stands for and who makes it.',
  },
  {
    label: 'GitHub',
    href: SOCIAL_LINKS.github,
    about: 'The source code.',
  },
  {
    label: 'Report a problem',
    href: SOCIAL_LINKS.githubIssues,
    about: 'Bugs, ideas and questions.',
  },
  {
    label: 'Sponsors',
    href: '/sponsors',
    about: 'Who supports ogimg, and how to join them.',
  },
  {
    label: 'Brand',
    href: '/brand',
    about: 'The logo, colors and type, with files to download.',
  },
  {
    label: 'Credits',
    href: '/credits',
    about: 'The people and projects ogimg is built on, with their licenses.',
  },
  {
    label: `${LICENSE.name} license`,
    href: LICENSE.url,
    about: 'What you may do with the code.',
  },
  ...(CONTACT_EMAIL
    ? [
        {
          label: 'Email',
          href: `mailto:${CONTACT_EMAIL}`,
          about: 'Write to the people behind ogimg.',
        },
      ]
    : []),
]

export const legalLinks: SiteLink[] = [
  {
    label: 'Privacy',
    href: '/privacy',
    about:
      'What stays in the browser, what reaches a server, and for how long.',
  },
  {
    label: 'Terms',
    href: '/terms',
    about: 'What you may do with ogimg, and who owns what you make.',
  },
]

/** For assistants, crawlers and anyone who prefers plain text. */
export const machineLinks: SiteLink[] = [
  {
    label: 'llms.txt',
    href: '/llms.txt',
    about: 'An index of the site for language models.',
  },
  {
    label: 'index.md',
    href: '/index.md',
    about: 'The landing page as Markdown.',
  },
  {
    label: 'sitemap.xml',
    href: '/sitemap.xml',
    about: 'Every page search engines should know.',
  },
  {
    label: 'robots.txt',
    href: '/robots.txt',
    about: 'What crawlers may visit.',
  },
]

export const supportLinks: SiteLink[] = [
  {
    label: 'GitHub Sponsors',
    href: SPONSORS_LINKS.github,
    about: 'Once or every month, through GitHub.',
  },
  {
    label: 'Buy Me a Coffee',
    href: SPONSORS_LINKS.buymeacoffee,
    about: 'A one-off thank you, with a card.',
  },
]

/** Pages with their own address. The sitemap and the index both use them. */
export const pagePaths = [
  '/',
  '/editor',
  '/about',
  '/showcase',
  '/changelog',
  '/sponsors',
  '/brand',
  '/credits',
  '/privacy',
  '/terms',
]

export const absolute = (href: string) =>
  href.startsWith('/') ? `${SITE_URL}${href}` : href

export const isExternal = (href: string) => !href.startsWith('/')
