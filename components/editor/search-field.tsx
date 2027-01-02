import { Search } from 'lucide-react'

/** Where you type to find something in a menu. Enter takes the first one. */
export function SearchField({
  label,
  placeholder,
  value,
  onChange,
  onEnter,
}: {
  label: string
  placeholder: string
  value: string
  onChange: (value: string) => void
  onEnter: () => void
}) {
  return (
    <div className="flex h-11 items-center gap-2.5 rounded-[14px] bg-tile px-3.5 outline-2 outline-transparent focus-within:outline-ink">
      <Search aria-hidden className="size-4 shrink-0 text-faint" />
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || !value.trim()) return
          event.preventDefault()
          onEnter()
        }}
        className="h-full min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-faint max-md:text-base"
      />
    </div>
  )
}
