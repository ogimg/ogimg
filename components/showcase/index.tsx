'use client'

import { useState } from 'react'
import { showcase } from '@/constants/showcase'
import { useQueryTab } from '@/hooks/use-query-tab'
import { playSound } from '@/lib/sound'
import { CardDialog } from './card-dialog'
import { CardSlot, EmptySlot, OpenSlot } from './slots'

const columns = 2
/** Two full rows at least, and there is always one place to take. */
const places = Math.max(
  columns * 2,
  Math.ceil((showcase.length + 1) / columns) * columns,
)
const empty = Array.from(
  { length: places - showcase.length - 1 },
  (_, index) => index,
)

const closed = 'none'
const ids = [closed, ...showcase.map(({ id }) => id)]

/** Every featured card. The open one is in the address, so it can be shared. */
export function Showcase() {
  const [id, setId] = useQueryTab('card', ids)
  const card = showcase.find((one) => one.id === id)
  // It stays in view while the dialog fades out.
  const [last, setLast] = useState(showcase[0])
  if (card && card !== last) setLast(card)

  return (
    <>
      <ul className="grid gap-x-5 gap-y-9 sm:grid-cols-2">
        {showcase.map((one) => (
          <li key={one.id}>
            <CardSlot
              card={one}
              onOpen={() => {
                setId(one.id)
                playSound('select')
              }}
            />
          </li>
        ))}
        <li>
          <OpenSlot />
        </li>
        {empty.map((index) => (
          <li key={index} aria-hidden className="max-sm:hidden">
            <EmptySlot index={index} />
          </li>
        ))}
      </ul>
      <CardDialog card={last} open={!!card} onClose={() => setId(closed)} />
    </>
  )
}
