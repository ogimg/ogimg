'use client'

import { useDeferredValue, useMemo, useState } from 'react'
import { BrandLogo } from '@/components/brand/brand-logo'
import {
  type Brand,
  brandGroups,
  brands,
  searchBrands,
} from '@/lib/editor/brands'
import { type LogoEntry, logoCount } from '@/lib/editor/more-logos'
import { search } from '@/lib/editor/search'
import { SearchField } from './search-field'
import { useCollection } from './use-collection'

/** As many as anyone looks through. After that, another word is faster. */
const shown = 90

function BrandButton({
  brand,
  onPick,
}: {
  brand: Brand
  onPick: (brand: Brand) => void
}) {
  return (
    <button
      type="button"
      title={brand.name}
      aria-label={`Add ${brand.name} logo`}
      onClick={() => onPick(brand)}
      className="pressable grid aspect-square place-items-center rounded-[13px] hover:bg-tile"
    >
      <BrandLogo brand={brand} className="size-7" />
    </button>
  )
}

const textOf = ([slug, name, also]: LogoEntry) => ({
  name,
  also: `${slug} ${also}`,
})

/** The logos used most to browse, and every logo of theSVG to search. */
export function BrandPicker({ onPick }: { onPick: (brand: Brand) => void }) {
  const [query, setQuery] = useState('')
  const typed = useDeferredValue(query.trim())
  const more = useCollection<LogoEntry>('/thesvg')
  const found = useMemo(
    () =>
      typed
        ? [
            ...searchBrands(typed),
            ...search(more, typed, textOf).map(([id, name]) => ({
              id,
              name,
            })),
          ]
        : null,
    [typed, more],
  )
  const groups = found
    ? [{ title: '', brands: found.slice(0, shown) }]
    : brandGroups
  const total = more.length ? brands.length + more.length : logoCount
  return (
    <div className="grid min-h-0 grid-rows-[auto_1fr] gap-2">
      <SearchField
        label="Search logos"
        placeholder={`Search ${total.toLocaleString('en')} logos`}
        value={query}
        onChange={setQuery}
        onEnter={() => found?.[0] && onPick(found[0])}
      />
      <div className="scroll-area -mr-1 h-[264px] pr-1">
        {groups.map(({ title, brands: list }) => (
          <section key={title} aria-label={title || 'Found'}>
            {title && (
              <h3 className="px-1 pt-2 pb-1 text-[12px] text-muted-foreground">
                {title}
              </h3>
            )}
            <div className="grid grid-cols-6 gap-1">
              {list.map((brand) => (
                <BrandButton key={brand.id} brand={brand} onPick={onPick} />
              ))}
            </div>
          </section>
        ))}
        {found && found.length > shown && (
          <p className="px-1 py-4 text-center text-[13px] text-muted-foreground">
            {(found.length - shown).toLocaleString('en')} more. Type another
            word to find yours.
          </p>
        )}
        {found?.length === 0 && (
          <p className="px-1 py-6 text-center text-[13px] text-muted-foreground">
            No logo with that name. You can upload it.
          </p>
        )}
      </div>
    </div>
  )
}
