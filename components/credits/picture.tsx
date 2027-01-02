import {
  Bell,
  Layers2,
  type LucideIcon,
  Pipette,
  Scissors,
  SunMoon,
} from 'lucide-react'
import { BrandLogo } from '@/components/brand/brand-logo'
import type { CreditPicture } from '@/constants/credits'
import { scribbles } from '@/lib/editor/scribbles'

const icons: Record<string, LucideIcon> = {
  cutout: Scissors,
  state: Layers2,
  toast: Bell,
  theme: SunMoon,
  color: Pipette,
}

/** The first arrow, drawn with the same lines as in the editor. */
function Arrow() {
  const { box, strokes } = scribbles.swoop
  return (
    <svg
      aria-hidden="true"
      viewBox={box.join(' ')}
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6"
    >
      <path d={strokes.join('')} />
    </svg>
  )
}

function Mark({ show }: { show: CreditPicture }) {
  if ('picture' in show) {
    if (show.picture === 'arrow') return <Arrow />
    const Icon = icons[show.picture]
    return <Icon aria-hidden className="size-[22px]" strokeWidth={1.75} />
  }
  return (
    <BrandLogo
      brand={{ id: show.logo, name: show.logo }}
      className="size-[26px]"
    />
  )
}

/** The thing itself where there is one to show, and what it does otherwise. */
export const Picture = ({ show }: { show: CreditPicture }) => (
  <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-[15px] bg-tile">
    <Mark show={show} />
  </span>
)
