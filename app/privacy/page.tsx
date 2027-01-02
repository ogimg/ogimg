import { ChartNoAxesColumn, Cookie, HardDrive, Link2 } from 'lucide-react'
import type { Metadata } from 'next'
import { LegalPage, TextLink, WriteToUs } from '@/components/legal'
import { SOCIAL_LINKS } from '@/constants/site'

export const metadata: Metadata = {
  title: 'Privacy – ogimg',
  description:
    'What ogimg keeps in your browser, what reaches a server, for how long, and how to remove it.',
  alternates: { canonical: '/privacy' },
}

const points = [
  {
    icon: HardDrive,
    title: 'Your pictures stay with you',
    text: 'Designs and the pictures you add are kept in your browser. They are never uploaded.',
  },
  {
    icon: Link2,
    title: 'Links go through our server',
    text: 'When you paste a link, our server opens that page to take its picture.',
  },
  {
    icon: Cookie,
    title: 'No cookies, no ads, no account',
    text: 'There is nothing to sign up for, and nobody is sold anything about you.',
  },
  {
    icon: ChartNoAxesColumn,
    title: 'We count visits, not people',
    text: 'Visit statistics are anonymous and do not follow you to other sites.',
  },
]

const parts = [
  {
    id: 'who',
    title: 'Who this is about',
    body: (
      <p>
        ogimg.dev is run by {SOCIAL_LINKS.author.name}, who is “we” on this page
        and is responsible for your data here. Questions go to <WriteToUs />. If
        you run your own copy of ogimg, this page does not cover it.
      </p>
    ),
  },
  {
    id: 'browser',
    title: 'What stays in your browser',
    body: (
      <>
        <p>
          These are saved on your device, in the storage your browser keeps for
          this site. We cannot see them.
        </p>
        <ul>
          <li>Your designs, and the pictures and logos you add to them.</li>
          <li>
            The websites you opened in the editor, with their pictures, so their
            templates are there next time.
          </li>
          <li>
            Your settings: light or dark, sounds, export format and which panels
            are open.
          </li>
        </ul>
        <p>
          Editing, exporting and removing a background all happen on your
          device. For the last one, your browser downloads a model from our
          site, and your picture stays where it is.
        </p>
      </>
    ),
  },
  {
    id: 'links',
    title: 'When you start from a link',
    body: (
      <>
        <p>
          The address you paste is sent to our server. The server opens that
          page like a visitor would, takes its picture, reads its headline,
          colors and icon, and sends them back to you.
        </p>
        <ul>
          <li>
            The result may be kept for up to <strong>one hour</strong>, so the
            next person who asks for the same page gets it faster.
          </li>
          <li>
            Your IP address is held in the server’s memory for a short time, to
            limit how many pages one visitor can open. It is not written to a
            database.
          </li>
          <li>The website sees a visit from our server, not from you.</li>
        </ul>
        <p>
          Please do not paste private links, such as one with a password or a
          secret key in it.
        </p>
      </>
    ),
  },
  {
    id: 'visits',
    title: 'Counting visits',
    body: (
      <>
        <p>
          We use{' '}
          <TextLink href="https://vercel.com/docs/analytics/privacy-policy">
            Vercel Web Analytics
          </TextLink>{' '}
          to learn which pages are used. For each visit it can note the page,
          the time, the site you came from, your rough location, and your kind
          of device, browser and system.
        </p>
        <p>
          It sets no cookies. Visitors are told apart by a code made from the
          request, which is thrown away after 24 hours. We take out the links
          you paste and the designs you open before anything is counted.
        </p>
      </>
    ),
  },
  {
    id: 'hosting',
    title: 'Hosting and logs',
    body: (
      <p>
        The site runs on{' '}
        <TextLink href="https://vercel.com/legal/privacy-policy">
          Vercel
        </TextLink>
        . Like any host, it handles your IP address and the address you ask for
        in order to answer, and keeps logs for a limited time to fix problems
        and stop abuse. That includes links you paste in the editor. Vercel is
        based in the United States, so this can happen outside your country.
      </p>
    ),
  },
  {
    id: 'others',
    title: 'Other sites',
    body: (
      <>
        <p>
          Some buttons take you somewhere else, where that site’s own rules
          apply:
        </p>
        <ul>
          <li>GitHub and X, for the code, problems and messages.</li>
          <li>
            GitHub Sponsors, Buy Me a Coffee and UPI apps, for support. We never
            see your card or bank details, but we may see your name and the
            amount.
          </li>
          <li>
            ChatGPT, Claude, Perplexity, Grok and Gemini, from the footer. They
            get a question about ogimg and nothing about you from us.
          </li>
        </ul>
        <p>
          If you write to us, we keep your message and address for as long as we
          need them to answer. Anything you post on GitHub is public.
        </p>
        <p>
          If you send a card for the{' '}
          <TextLink href="/showcase">showcase</TextLink>, we show it with the
          name and link you gave us, until you ask us to take it down.
        </p>
      </>
    ),
  },
  {
    id: 'why',
    title: 'Why we may use it',
    body: (
      <p>
        Opening a link is something you ask for, so we use the address to do it.
        Logs, limits and visit statistics are there because we have a fair
        interest in a site that works and is not abused. We do not sell your
        data, show ads, or use your pictures to train anything.
      </p>
    ),
  },
  {
    id: 'remove',
    title: 'Removing your data',
    body: (
      <>
        <p>
          Delete a design in Projects, or a website in the editor. To remove
          everything at once, clear the site data for ogimg.dev in your browser.
          This cannot be undone, so export what you want to keep.
        </p>
        <p>
          You can also ask us what we hold about you, or ask us to correct or
          delete it, at <WriteToUs />. There are no accounts, so most of the
          time that is only the messages you sent. If you are not happy with the
          answer, you can complain to the data protection authority where you
          live.
        </p>
      </>
    ),
  },
  {
    id: 'children',
    title: 'Children',
    body: (
      <p>
        ogimg is not made for children, and we do not knowingly collect anything
        about them. If you think a child sent us something, write to us and we
        will delete it.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes',
    body: (
      <p>
        When this page changes, so does the date at the top. Every earlier
        version is{' '}
        <TextLink
          href={`${SOCIAL_LINKS.github}/commits/HEAD/app/privacy/page.tsx`}
        >
          public on GitHub
        </TextLink>
        .
      </p>
    ),
  },
]

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Your work stays yours"
      intro="This is the privacy policy of ogimg, in plain words: what stays on your device, what reaches a server, and for how long."
      updated="2027-01-03"
      points={points}
      parts={parts}
    />
  )
}
