import {
  Bot,
  ChartSpline,
  Clipboard,
  Command,
  Component,
  Crop,
  Download,
  Droplet,
  Eye,
  EyeOff,
  Folder,
  Github,
  Globe,
  Hand,
  HeartHandshake,
  Image,
  Layers2,
  LayoutTemplate,
  Link2,
  Lock,
  type LucideIcon,
  Mountain,
  Palette,
  PenLine,
  Scale,
  ScanLine,
  Share2,
  Shuffle,
  Spline,
  SquareDashed,
  SunMoon,
  Type,
  Upload,
  Volume2,
} from 'lucide-react'

/** The picture that belongs to a story. See components/changelog/pictures.tsx. */
export type StoryPicture =
  | 'showcase'
  | 'logos'
  | 'cutout'
  | 'prints'
  | 'link'
  | 'canvas'
  | 'mark'

export type Story = {
  title: string
  text: string
  picture: StoryPicture
  link: { label: string; href: string }
  /** Takes the full width. */
  wide?: boolean
}

/** Too small for a picture, and still worth knowing. */
export type Note = {
  icon: LucideIcon
  title: string
  text: string
  href?: string
}

export type Month = {
  /** In the address, like /changelog#january-2027. */
  id: string
  name: string
  text: string
  stories: Story[]
  notes: { name: string; items: Note[] }[]
}

/** Newest first. Only things that people can see or use. */
export const changelog: Month[] = [
  {
    id: 'january-2027',
    name: 'January 2027',
    text: 'A lot more to work with, and a place to show what you made with it.',
    stories: [
      {
        title: 'Show what you made',
        text: 'There is a showcase now. Send a card from your site, and it gets a place there with your name, a link to you and an address of its own to share.',
        picture: 'showcase',
        link: { label: 'Open the showcase', href: '/showcase' },
        wide: true,
      },
      {
        title: 'More than 5,800 logos',
        text: 'Search for a tool, a language or a brand and put it on your card. There are 1,700 icons beside them.',
        picture: 'logos',
        link: { label: 'Find yours', href: '/editor' },
      },
      {
        title: 'Cut out anything',
        text: 'Remove the background of a picture with one press. It happens on your device, so the picture stays with you.',
        picture: 'cutout',
        link: { label: 'Try it on a picture', href: '/editor' },
      },
      {
        title: 'Print everything',
        text: 'Dither, scan, halftone and ASCII now work on wallpapers as well as on your own pictures. In one ink, or in the colors they came with.',
        picture: 'prints',
        link: { label: 'Print something', href: '/editor' },
        wide: true,
      },
    ],
    notes: [
      {
        name: 'In the editor',
        items: [
          {
            icon: LayoutTemplate,
            title: 'Templates for more kinds of work',
            text: 'Numbers, code, GitHub projects and writing. They are sorted into groups, so the right one is quick to find.',
          },
          {
            icon: Type,
            title: '44 typefaces',
            text: 'From quiet to handwritten. Search them, and see each one in your own words.',
          },
          {
            icon: Palette,
            title: '18 new gradients',
            text: 'Painted by an engine of our own, with ribbed glass and pixels to put on top.',
          },
          {
            icon: Lock,
            title: 'Keep the colors you like',
            text: 'Lock them, and shuffle the rest until it feels right.',
          },
          {
            icon: Mountain,
            title: 'Wallpapers from outside',
            text: 'Hills, flowers, water and skies, beside the abstract ones.',
          },
          {
            icon: ChartSpline,
            title: 'Graphs',
            text: 'Lines, bars and rings that take on the colors of your design.',
          },
          {
            icon: Upload,
            title: 'Your logo, everywhere',
            text: 'Upload it once. It takes the place of the icon in a template, and turns white on a dark card.',
          },
          {
            icon: Eye,
            title: 'Words that stay readable',
            text: 'Black and white words turn over when a new backdrop would hide them.',
          },
          {
            icon: SquareDashed,
            title: 'Patterns that fade',
            text: 'From an edge, a corner or the center, to leave room for your words.',
          },
          {
            icon: Spline,
            title: 'Pictures made of lines',
            text: 'Thirteen line layouts, with your own spacing, weight and color.',
          },
        ],
      },
      {
        name: 'Around the site',
        items: [
          {
            icon: Component,
            title: 'A brand page',
            text: 'The logo, the colors and a badge for your README, ready to copy.',
            href: '/brand',
          },
          {
            icon: Hand,
            title: 'An about page',
            text: 'Who makes ogimg, and why it is free.',
            href: '/about',
          },
          {
            icon: Scale,
            title: 'Credits',
            text: 'Everyone whose work is part of ogimg, with their license.',
            href: '/credits',
          },
          {
            icon: EyeOff,
            title: 'Privacy and terms',
            text: 'In plain words, and short enough to read.',
            href: '/privacy',
          },
          {
            icon: Bot,
            title: 'Ask an AI about ogimg',
            text: 'Open your favorite one from the footer, with the question filled in.',
          },
          {
            icon: HeartHandshake,
            title: 'Ways to help',
            text: 'Sponsor the project, or send a little with UPI.',
            href: '/sponsors',
          },
        ],
      },
    ],
  },
  {
    id: 'december-2026',
    name: 'December 2026',
    text: 'ogimg starts over, with a new editor and a new face.',
    stories: [
      {
        title: 'Start from a link',
        text: 'Paste the address of your site. ogimg takes a picture of it, reads the headline and the colors, and lays them out in several designs. You pick one and go on from there.',
        picture: 'link',
        link: { label: 'Paste your link', href: '/' },
        wide: true,
      },
      {
        title: 'A real canvas',
        text: 'Words, pictures, shapes, arrows and notes are layers now. Drag, turn, resize and group them, and undo what you do not like.',
        picture: 'canvas',
        link: { label: 'Open the editor', href: '/editor' },
      },
      {
        title: 'An O, printed in pixels',
        text: 'The new logo is twelve pixels wide, with light on one side. Move over it, and the missing pixels fill in.',
        picture: 'mark',
        link: { label: 'See how it is drawn', href: '/brand' },
      },
    ],
    notes: [
      {
        name: 'In the editor',
        items: [
          {
            icon: Component,
            title: 'Ready components',
            text: 'Quotes, prices, reviews, terminals and posts. They wear your colors, and every word can be changed.',
          },
          {
            icon: PenLine,
            title: 'Notes by hand',
            text: 'Arrows, circles and underlines that look drawn, with a few words in pen.',
          },
          {
            icon: Droplet,
            title: 'Liquid glass',
            text: 'Turn a shape, an icon or a word into glass that bends what is behind it.',
          },
          {
            icon: Layers2,
            title: 'Borders and tilt',
            text: 'Frame a picture in glass, stack it or fan it out, and lean it back in 3D.',
          },
          {
            icon: Crop,
            title: 'Any part of a page',
            text: 'Open the whole page, scroll, and press the section that you want.',
          },
          {
            icon: Image,
            title: 'The image a site has now',
            text: 'Bring it to the canvas, copy it, or download the original file.',
          },
          {
            icon: ScanLine,
            title: 'Hide what is private',
            text: 'Blur or pixelate a part of a screenshot.',
          },
          {
            icon: Shuffle,
            title: 'Surprise me',
            text: 'New colors, a new layout or both, when you need an idea.',
          },
          {
            icon: Share2,
            title: 'See it before you share it',
            text: 'Your link as X, Slack, LinkedIn, Discord, WhatsApp and Messages show it.',
          },
          {
            icon: Link2,
            title: 'Tags, ready to paste',
            text: 'Finished for HTML or Next.js, with a warning when a title is too long.',
          },
          {
            icon: Download,
            title: 'Up to 6K',
            text: 'Export as PNG, JPEG or WebP, with no watermark.',
          },
          {
            icon: Clipboard,
            title: 'Straight to the clipboard',
            text: 'Copy the card, and paste it where you need it.',
          },
          {
            icon: Command,
            title: 'Keyboard shortcuts',
            text: 'Tools, layers, zoom and export, without leaving the keyboard.',
          },
          {
            icon: Volume2,
            title: 'Sounds, if you want them',
            text: 'Six small sets, made in your browser. They are off until you pick one.',
          },
        ],
      },
      {
        name: 'Around the site',
        items: [
          {
            icon: Folder,
            title: 'A page for your projects',
            text: 'Search, rename, copy or download them. They are saved in your browser.',
            href: '/projects',
          },
          {
            icon: SunMoon,
            title: 'Light and dark',
            text: 'For the site and the editor.',
          },
          {
            icon: Github,
            title: 'Open source',
            text: 'Read the code, run it yourself, or help to make it better.',
            href: 'https://github.com/ogimg/ogimg',
          },
          {
            icon: Globe,
            title: 'A new address',
            text: 'ogimg lives at ogimg.dev now.',
          },
        ],
      },
    ],
  },
]
