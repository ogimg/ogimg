import { Github, Globe } from 'lucide-react'
import { RiTwitterXLine } from 'react-icons/ri'
import { PrintedMark } from '@/components/brand-guide/printed-mark'
import { Button } from '@/components/ui/button'
import { SOCIAL_LINKS } from '@/constants/site'
import { Signature } from './signature'

const { author } = SOCIAL_LINKS

const places = [
  { name: 'GitHub', href: author.url, icon: Github },
  { name: 'X', href: author.x, icon: RiTwitterXLine },
  { name: 'Website', href: author.website, icon: Globe },
]

/** Why ogimg exists, signed by the person who makes it. */
export const Letter = () => (
  <div className="relative grid overflow-hidden rounded-[28px] bg-panel shadow-panel lg:grid-cols-[minmax(0,1fr)_38%]">
    <div className="p-6 sm:p-10 lg:p-14">
      <div className="grid max-w-[30em] gap-5 text-[19px] leading-[1.6] tracking-[-0.015em] md:text-[21px]">
        <p>
          When you share a link, the picture is what people see first. Still, it
          is often the last thing anyone makes, if it gets made at all.
        </p>
        <p className="text-muted-foreground">
          I think that part should be easy, and even a little fun. So ogimg is a
          real canvas in your browser. Paste a link or start from a template,
          change what you like, and take the image with you.
        </p>
        <p className="text-muted-foreground">
          It is free and open source, and it is made for everyone who puts
          something on the web.
        </p>
      </div>
      <Signature className="mt-8 w-44" />
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-hairline border-t pt-5">
        <p className="text-[15px]">
          <span className="font-medium">{author.name}</span>
          <span className="block text-muted-foreground">
            just a guy who builds stuff
          </span>
        </p>
        <ul className="flex gap-2">
          {places.map(({ name, href, icon: Icon }) => (
            <li key={name}>
              <Button size="icon" asChild>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${author.name} on ${name}`}
                  title={name}
                >
                  <Icon />
                </a>
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
    <div aria-hidden className="relative max-lg:hidden">
      <PrintedMark
        fine
        className="-translate-y-1/2 absolute top-1/2 left-0 size-[576px]"
      />
    </div>
  </div>
)
