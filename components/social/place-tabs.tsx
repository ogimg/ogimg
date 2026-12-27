'use client'

import { Segmented } from '@/components/fields'
import { type LinkPlace, linkPlaces, placeIcons } from './link-card'

const options = linkPlaces.map((value) => {
  const Icon = placeIcons[value]
  return {
    value,
    title: value,
    label: (
      <>
        <Icon aria-hidden className="!size-[15px]" />
        <span className="max-sm:hidden">{value}</span>
      </>
    ),
  }
})

/** The apps a link can be shown in, with their marks. */
export const PlaceTabs = ({
  value,
  onChange,
  className,
}: {
  value: LinkPlace
  onChange: (place: LinkPlace) => void
  className?: string
}) => (
  <Segmented
    raised
    label="App"
    value={value}
    options={options}
    onChange={onChange}
    className={className}
  />
)
