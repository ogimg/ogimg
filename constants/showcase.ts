import { SITE_URL, SOCIAL_LINKS } from './site'

export type ShowcaseCard = {
  /** In the address, so a card can be shared: /showcase?card=<id>. */
  id: string
  name: string
  /** The site that the card belongs to. */
  url: string
  /** The image, 1200 × 630 or larger, in `public/showcase`. */
  image: string
  /** What the picture shows, for people who cannot see it. */
  alt: string
  by: { name: string; url: string }
  /** One or two sentences about the site or the card. */
  about: string
  /** What it is made of, as people know it from the editor. */
  using?: string
  /** A template that opens this card in the editor, if its maker said yes. */
  template?: string
}

/** Add a card here and it takes the next open place on /showcase. */
export const showcase: ShowcaseCard[] = [
  {
    id: 'ogimg',
    name: 'ogimg',
    url: SITE_URL,
    image: '/og-image.png',
    alt: 'The words Open Graph images worth clicking, beside a large O printed in blue dots',
    by: { name: SOCIAL_LINKS.author.name, url: SOCIAL_LINKS.author.x },
    about:
      'Our own card, made the way you would make yours. The big O is a grey picture, printed with the Dither effect in one blue ink.',
    using: 'Host Grotesk, Geist and Dither',
    template: 'worth-clicking',
  },
]

const note = `Hi! Here is a card I made with ogimg.

The site: [link]
Made by: [your name, and a link to you]
About it: [one sentence]`

const subject = 'A card for the ogimg showcase'

/** The same note twice. Only what others may do with the card differs. */
export const showcaseTopics = [
  {
    name: 'Show it here',
    about: 'Your card is on this page, with your name and your link.',
    subject,
    note,
    end: 'This is my site, and you can show the card on ogimg.dev. Please do not make it a template.',
  },
  {
    name: 'Show it, and share it as a template',
    about:
      'The same, and people can open a copy in the editor to start their own.',
    subject,
    note,
    end: 'This is my site, and you can show the card on ogimg.dev. Others can use it as a template too.',
  },
]

export const showcaseTerms = [
  {
    title: 'What we look for',
    points: [
      'A card made with ogimg',
      'A site that is live, and yours',
      'Fine for everyone to see: nothing hateful, adult or misleading',
    ],
  },
  {
    title: 'What you get',
    points: [
      'A place on this page, with a large view',
      'Your name, linked to wherever you like',
      'A button to your site, and a link to share',
    ],
  },
]

export const showcaseQuestions = [
  {
    question: 'What does it cost?',
    answer:
      'Nothing. And if you have no GitHub account, you can send your card on X or by email.',
  },
  {
    question: 'How long does it take?',
    answer:
      'A person reads every note, so it can take a few days. We write back when your card is up.',
  },
  {
    question: 'Will every card be shown?',
    answer:
      'No. We choose cards that are finished, easy to read and different from the ones that are already here. If yours is not one of them, you can always send another.',
  },
  {
    question: 'What does it mean to share it as a template?',
    answer:
      'We rebuild your design in the editor, without your logo. People can then open a copy and put in their own words, colors and pictures. Your card on this page stays as it is.',
  },
  {
    question: 'My site is not online yet. Can I send it?',
    answer:
      'Please wait until it is. We take the picture from your site, and the button beside your card has to lead somewhere.',
  },
  {
    question: 'Can I change my card, or take it down?',
    answer:
      'Yes, at any time. Write to us the same way you sent it, and we change it or remove it.',
  },
]
