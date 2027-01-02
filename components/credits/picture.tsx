import { Bell, Layers2, type LucideIcon, Pipette, Scissors } from 'lucide-react'
import { BrandLogo } from '@/components/brand/brand-logo'
import type { CreditPicture } from '@/constants/credits'

const icons: Record<string, LucideIcon> = {
  cutout: Scissors,
  state: Layers2,
  toast: Bell,
  color: Pipette,
}

function Mark({ show }: { show: CreditPicture }) {
  if ('picture' in show) {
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
