import { Covers, Points } from '@/components/announcement/first-taste'
import { EditorPicture, Hero } from '@/components/announcement/hero'
import { Navbar } from '@/components/announcement/navbar'
import { Hairline, Rails } from '@/components/layout/hairline'
import { LICENSE, SOCIAL_LINKS } from '@/constants/site'

const link =
  'font-medium text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors duration-150 hover:decoration-foreground'
const outside = { target: '_blank', rel: 'noreferrer' }

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <EditorPicture />
        <Rails rising>
          <Hairline />
          <section aria-labelledby="taste">
            <header className="grid justify-items-center gap-4 px-6 py-16 text-center md:py-20">
              <h2
                id="taste"
                className="font-display font-medium text-[clamp(32px,4.6vw,52px)] leading-[1.02] tracking-[-0.045em]"
              >
                A first taste
              </h2>
              <p className="text-[17px] text-muted-foreground">
                Six covers made in the new ogimg.
              </p>
            </header>
            <Hairline />
            <Covers />
            <Hairline />
            <Points />
          </section>
          <Hairline />
        </Rails>
      </main>
      <footer>
        <Rails>
          <div className="flex flex-col gap-2 px-6 py-7 text-[13px] text-muted-foreground sm:flex-row sm:justify-between md:px-8">
            <p>
              © {new Date().getFullYear()} ogimg. Open source under{' '}
              <a href={LICENSE.url} {...outside} className={link}>
                {LICENSE.name}
              </a>
            </p>
            <p>
              Built by{' '}
              <a
                href={SOCIAL_LINKS.author.website}
                {...outside}
                className={link}
              >
                Megh
              </a>
            </p>
          </div>
        </Rails>
      </footer>
    </>
  )
}
