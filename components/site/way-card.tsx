import type { ReactNode } from 'react'
import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import { SPONSORS_LINKS, UPI_ID } from '@/constants/constant'
import { CodePicture, CupPicture, HeartPicture } from './way-pictures'

const button = 'h-11 rounded-[18px]'
const at = UPI_ID.indexOf('@')

/** One way to give: a picture of it in pixels, a few words and its button. */
const Card = ({
  picture,
  name,
  text,
  children,
}: {
  picture: ReactNode
  name: string
  text: ReactNode
  children: ReactNode
}) => (
  <li className="group/way relative flex flex-col rounded-[28px] bg-panel p-2.5 shadow-panel transition-shadow duration-240 ease-out hover:shadow-float">
    <div className="grid h-[208px] place-items-center overflow-hidden rounded-[18px] bg-tile">
      {picture}
    </div>
    <div className="flex-1 px-2 pt-4.5 pb-5">
      <h3 className="font-medium text-[17px] tracking-[-0.015em]">{name}</h3>
      <p className="mt-1 text-[14.5px] text-muted-foreground leading-[1.5]">
        {text}
      </p>
    </div>
    {children}
  </li>
)

/** Opens a page elsewhere, from anywhere on its card. */
const Visit = ({ href, children }: { href: string; children: string }) => (
  <Button variant="tile" asChild className={button}>
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="after:absolute after:inset-0 after:rounded-[28px]"
    >
      {children}
    </a>
  </Button>
)

export const GitHubCard = () => (
  <Card
    picture={<HeartPicture />}
    name="GitHub Sponsors"
    text="Once or every month, with your GitHub account."
  >
    <Visit href={SPONSORS_LINKS.github}>Sponsor on GitHub</Visit>
  </Card>
)

export const CoffeeCard = () => (
  <Card
    picture={<CupPicture />}
    name="Buy Me a Coffee"
    text="A one-time thank you, paid with a card."
  >
    <Visit href={SPONSORS_LINKS.buymeacoffee}>Buy a coffee</Visit>
  </Card>
)

/** UPI has no page to open, so this one hands over a code and the address. */
export const UpiCard = () => (
  <Card
    picture={<CodePicture />}
    name="UPI"
    text={
      <>
        Scan it with any UPI app.
        <span className="block font-mono text-[13px] text-foreground leading-[1.65] transition-colors duration-240 group-has-data-copied/way:text-ink">
          {/* Where there is no room for one line, it breaks at the @. */}
          {UPI_ID.slice(0, at)}
          <wbr />
          {UPI_ID.slice(at)}
        </span>
      </>
    }
  >
    <CopyButton
      text={UPI_ID}
      label="Copy UPI ID"
      size="md"
      className={`${button} data-copied:bg-ink-soft data-copied:text-ink`}
    />
  </Card>
)
