import { Github, Star } from 'lucide-react'
import Image from 'next/image'
import type { CSSProperties } from 'react'
import { RiTwitterXLine } from 'react-icons/ri'
import { SOCIAL_LINKS } from '@/constants/site'
import { githubStars } from '@/lib/github-stars'
import { Action } from './action'
import { SimmeringMark } from './simmering-mark'
import { Sky } from './sky'

const order = (index: number) => ({ '--i': index }) as CSSProperties

async function StarAction() {
  const stars = await githubStars()
  return (
    <Action main href={SOCIAL_LINKS.github}>
      <Github /> Star on GitHub
      {stars && (
        <span className="ml-1 flex items-center gap-1 border-white/25 border-l pl-3 tabular-nums">
          <Star className="size-3.5! fill-current" /> {stars}
        </span>
      )}
    </Action>
  )
}

export const Hero = () => (
  <section className="relative flex h-[min(780px,calc(100svh-90px))] min-h-[620px] items-center max-sm:min-h-[700px] justify-center">
    <Sky />
    <div className="relative grid w-full max-w-[1000px] justify-items-center px-6 pt-10 pb-16 text-center">
      <div className="focus-in" style={order(1)}>
        <SimmeringMark className="h-[147px] w-[84px]" />
      </div>
      <h1
        className="focus-in mt-7 font-display font-medium text-[clamp(40px,12.4vw,124px)] leading-[0.9] tracking-[-0.06em]"
        style={order(3)}
      >
        Cooking ogimg
      </h1>
      <p
        className="focus-in mt-6 max-w-[460px] text-[17px] text-muted-foreground leading-relaxed"
        style={order(5)}
      >
        A new editor for the picture people see when they share your link. Free,
        open source, and on its way.
      </p>
      <div
        className="focus-in mt-8 flex flex-wrap justify-center gap-3"
        style={order(7)}
      >
        <StarAction />
        <Action href={SOCIAL_LINKS.x}>
          <RiTwitterXLine /> Follow on X
        </Action>
      </div>
    </div>
  </section>
)

const about =
  'The new ogimg editor: templates on the left, the canvas in the middle and backdrops on the right'

/** The editor as it runs today, resting on the clouds. */
export const EditorPicture = () => (
  <div className="focus-in relative z-10 mx-auto w-full max-w-[1000px] px-3 pb-14 [--i:9] md:px-6 md:pb-20">
    <div className="rounded-[clamp(16px,2.6vw,30px)] bg-panel p-1.5 shadow-float md:p-2.5">
      {(['light', 'dark'] as const).map((theme) => (
        <Image
          key={theme}
          src={`/cooking/editor-${theme}.webp`}
          alt={about}
          width={2000}
          height={1250}
          sizes="(min-width: 1000px) 932px, 95vw"
          className={
            theme === 'light'
              ? 'rounded-[clamp(11px,1.9vw,21px)] dark:hidden'
              : 'hidden rounded-[clamp(11px,1.9vw,21px)] dark:block'
          }
        />
      ))}
    </div>
  </div>
)
