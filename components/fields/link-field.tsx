'use client'

import { ArrowRight, Globe } from 'lucide-react'
import { type FormEvent, type ReactNode, useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { parseSite } from '@/lib/capture/address'
import { captureErrors } from '@/lib/capture/types'
import { cn } from '@/lib/utils'

type LinkFieldProps = {
  onSubmit: (address: string) => void
  /** Names the button. Without it the button is an arrow. */
  action?: ReactNode
  /** Tells two of them on one page apart. */
  label?: string
  autoFocus?: boolean
  className?: string
}

/** A web address with its own button. It checks the address before sending. */
export function LinkField({
  onSubmit,
  action,
  label = 'Website address',
  autoFocus,
  className,
}: LinkFieldProps) {
  const [address, setAddress] = useState('')
  const [invalid, setInvalid] = useState(false)
  const hint = useId()

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!parseSite(address)) {
      setInvalid(true)
      return
    }
    onSubmit(address.trim())
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)] gap-2"
    >
      <span
        className={cn(
          'flex h-12 min-w-0 items-center rounded-full bg-tile pr-1.5 pl-4 outline-2 outline-transparent transition-[outline-color] duration-150 focus-within:outline-ink',
          invalid && 'outline-danger focus-within:outline-danger',
          className,
        )}
      >
        <Globe aria-hidden className="size-[18px] shrink-0 text-faint" />
        <input
          type="text"
          inputMode="url"
          enterKeyHint="go"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          // biome-ignore lint/a11y/noAutofocus: it opens because the person asked to type a link.
          autoFocus={autoFocus}
          aria-label={label}
          aria-invalid={invalid}
          aria-describedby={invalid ? hint : undefined}
          placeholder="yoursite.com"
          value={address}
          onChange={(event) => {
            setAddress(event.target.value)
            setInvalid(false)
          }}
          className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-[15px] outline-none placeholder:text-faint max-md:text-base"
        />
        <Button
          type="submit"
          variant="primary"
          aria-label={action ? undefined : 'Open website'}
          className={cn(
            'group h-9 rounded-full text-[14px]',
            action ? 'px-4' : 'w-9 px-0',
          )}
        >
          {action}
          <ArrowRight className="transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
        </Button>
      </span>
      {invalid && (
        <span id={hint} role="alert" className="px-2 text-danger text-xs">
          {captureErrors.address}
        </span>
      )}
    </form>
  )
}
