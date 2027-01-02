import { BadgeCheck, Download, Gift, Handshake } from 'lucide-react'
import type { Metadata } from 'next'
import { LegalPage, TextLink, WriteToUs } from '@/components/legal'
import { LICENSE, SOCIAL_LINKS } from '@/constants/site'

export const metadata: Metadata = {
  title: 'Terms – ogimg',
  description:
    'The rules for using ogimg: what you may do, who owns what you make, and what we can and cannot promise.',
  alternates: { canonical: '/terms' },
}

const points = [
  {
    icon: Gift,
    title: 'Free to use',
    text: 'For yourself, for work and for clients. No account and no watermark.',
  },
  {
    icon: BadgeCheck,
    title: 'What you make is yours',
    text: 'We claim nothing in your designs, and you do not have to credit us.',
  },
  {
    icon: Handshake,
    title: 'Play fair',
    text: 'Use pictures, logos and pages you have the right to use, and do not trick people.',
  },
  {
    icon: Download,
    title: 'Keep a copy',
    text: 'Your work lives in your browser. We have no backup of it, so export what matters.',
  },
]

const parts = [
  {
    id: 'agreement',
    title: 'The agreement',
    body: (
      <p>
        These terms are between you and {SOCIAL_LINKS.author.name}, who runs
        ogimg.dev and is “we” on this page. By using the site you agree to them.
        If you do not, please do not use it. If you use ogimg for a company, you
        agree for that company too.
      </p>
    ),
  },
  {
    id: 'yours',
    title: 'What you make',
    body: (
      <>
        <p>
          Your designs belong to you. Use them anywhere, also to earn money. The
          templates, wallpapers and effects in the editor are there to be used
          in them.
        </p>
        <p>
          The fonts, icons and logos come from other people and keep their own
          licenses, which are on the{' '}
          <TextLink href="/credits">credits page</TextLink>.
        </p>
      </>
    ),
  },
  {
    id: 'others',
    title: 'What belongs to others',
    body: (
      <>
        <p>
          You are responsible for what you put in a design. Make sure you may
          use it.
        </p>
        <ul>
          <li>
            <strong>Logos</strong> are trademarks of their owners. Having one in
            the editor does not mean you may use it for anything, or that its
            owner supports you or us.
          </li>
          <li>
            <strong>Pictures of websites</strong> and the OG images you take
            from them still belong to whoever made them.
          </li>
          <li>
            <strong>People</strong> in your pictures have rights too.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'fair',
    title: 'What is not allowed',
    body: (
      <>
        <p>Please do not use ogimg to:</p>
        <ul>
          <li>break the law, or someone else’s rights;</li>
          <li>
            trick people, for example with a fake page or a card that pretends
            to be from another company;
          </li>
          <li>harass anyone, or spread hate;</li>
          <li>
            open pages you are not allowed to see, or reach private networks
            through our server;
          </li>
          <li>
            call our server with scripts, get around its limits, or make the
            site slow or unsafe for others.
          </li>
        </ul>
        <p>
          We may block anyone who does. If you want to make many images
          automatically, run your own copy.
        </p>
      </>
    ),
  },
  {
    id: 'code',
    title: 'The code',
    body: (
      <p>
        ogimg is open source under the{' '}
        <TextLink href={LICENSE.url}>{LICENSE.name} license</TextLink>. That
        license decides what you may do with the code, and these terms do not
        take any of it away. It does not cover our name and logo. The{' '}
        <TextLink href="/brand">brand page</TextLink> has the files for when you
        write about us.
      </p>
    ),
  },
  {
    id: 'support',
    title: 'Sponsoring',
    body: (
      <p>
        Sponsoring is a gift that keeps ogimg going. It does not buy a service.
        Payments go through GitHub, Buy Me a Coffee or your UPI app, under their
        rules. If you paid by mistake, write to <WriteToUs /> and we will try to
        put it right.
      </p>
    ),
  },
  {
    id: 'promises',
    title: 'What we cannot promise',
    body: (
      <>
        <p>
          ogimg is free and comes as it is. We do our best, but we cannot
          promise that it always works, has no mistakes, or stays the same.
          Parts of it can change or stop at any time.
        </p>
        <p>
          Your designs are saved only in your browser. They can be lost when you
          clear it or change devices, and we cannot bring them back.
        </p>
        <p>
          As far as the law allows, we are not responsible for losses that come
          from using ogimg, or from not being able to. Nothing here takes away
          rights that the law gives you and that cannot be given up.
        </p>
      </>
    ),
  },
  {
    id: 'report',
    title: 'Something of yours is here',
    body: (
      <p>
        If you see your work, logo or website used on ogimg.dev in a way you do
        not want, write to <WriteToUs />. Say what it is, where it is, and that
        it is yours, and we will look at it and remove it if we should.
      </p>
    ),
  },
  {
    id: 'law',
    title: 'Law and changes',
    body: (
      <>
        <p>
          The laws of India apply to these terms. If you are a consumer
          somewhere else, you keep the protection your own country gives you. If
          one part turns out not to be valid, the rest still counts.
        </p>
        <p>
          We may change these terms. The date at the top changes with them, and
          every earlier version is{' '}
          <TextLink
            href={`${SOCIAL_LINKS.github}/commits/HEAD/app/terms/page.tsx`}
          >
            public on GitHub
          </TextLink>
          . Using ogimg after a change means you agree to the new version. What
          we do with your data is in the{' '}
          <TextLink href="/privacy">privacy policy</TextLink>.
        </p>
      </>
    ),
  },
]

export default function TermsPage() {
  return (
    <LegalPage
      title="Fair and simple terms"
      intro="These are the terms and conditions of ogimg. They are short on purpose, so that you can really read them."
      updated="2027-01-02"
      points={points}
      parts={parts}
    />
  )
}
