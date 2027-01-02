'use client'

import { Search } from 'lucide-react'
import { useState } from 'react'
import {
  type Brand,
  brandAsset,
  brandGroups,
  brands,
  searchBrands,
} from '@/lib/editor/brands'
import { cn } from '@/lib/utils'

function BrandButton({
  brand,
  onPick,
}: {
  brand: Brand
  onPick: (brand: Brand) => void
}) {
  const picture = 'pointer-events-none size-7 object-contain'
  return (
    <button
      type="button"
      title={brand.name}
      aria-label={`Add ${brand.name} logo`}
      onClick={() => onPick(brand)}
      className="pressable grid aspect-square place-items-center rounded-[13px] hover:bg-tile"
    >
      {/* biome-ignore lint/performance/noImgElement: small files, only loaded when scrolled to. */}
      <img
        src={brandAsset(brand)}
        alt=""
        loading="lazy"
        className={cn(picture, brand.dark && 'dark:hidden')}
      />
      {brand.dark && (
        // biome-ignore lint/performance/noImgElement: the same logo, made for dark.
        <img
          src={brandAsset(brand, true)}
          alt=""
          loading="lazy"
          className={cn(picture, 'hidden dark:block')}
        />
      )}
    </button>
  )
}

/** Logos of languages and tools, to search or to browse. */
export function BrandPicker({ onPick }: { onPick: (brand: Brand) => void }) {
  const [query, setQuery] = useState('')
  const found = query.trim() ? searchBrands(query) : null
  const groups = found ? [{ title: '', brands: found }] : brandGroups
  return (
    <div className="grid min-h-0 grid-rows-[auto_1fr] gap-2">
      <div className="flex h-11 items-center gap-2.5 rounded-[14px] bg-tile px-3.5 outline-2 outline-transparent focus-within:outline-ink">
        <Search aria-hidden className="size-4 shrink-0 text-faint" />
        <input
          type="search"
          aria-label="Search logos"
          placeholder={`Search ${brands.length} logos`}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || !found?.length) return
            event.preventDefault()
            onPick(found[0])
          }}
          className="h-full min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-faint max-md:text-base"
        />
      </div>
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
        {found?.length === 0 && (
          <p className="px-1 py-6 text-center text-[13px] text-muted-foreground">
            No logo with that name. You can upload it.
          </p>
        )}
      </div>
    </div>
  )
}
