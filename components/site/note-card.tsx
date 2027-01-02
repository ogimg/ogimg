'use client'

import { Mail } from 'lucide-react'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { RiTwitterXLine } from 'react-icons/ri'
import { toast } from 'sonner'
import { Segmented } from '@/components/fields'
import { Button } from '@/components/ui/button'
import { SOCIAL_LINKS } from '@/constants/site'
import { playSound } from '@/lib/sound'

/** How a note starts. What is in brackets is left to the person. */
const topics = [
  {
    name: 'A launch',
    note: 'Hi! We are launching [what] on [date], and I would like ogimg to be part of it. Is there room?',
  },
  {
    name: 'A longer spot',
    note: 'Hi! I would like to see [company] on the sponsors page for [how long]. What would that take?',
  },
  {
    name: 'A partnership',
    note: 'Hi! I work on [project]. I think it goes well with ogimg, because [why].',
  },
  { name: 'Something else', note: 'Hi! I have an idea for ogimg: [idea]' },
]

const { author } = SOCIAL_LINKS

/** The two ways a note can leave. */
const ways = {
  x: {
    label: 'X',
    icon: RiTwitterXLine,
    to: author.twitter,
    action: 'Copy and open X',
    done: `Note copied. Paste it in a message to ${author.twitter}.`,
  },
  email: {
    label: 'Email',
    icon: Mail,
    to: author.email,
    action: 'Write the email',
    done: 'Opening your mail app. The note is copied too.',
  },
}

type Way = keyof typeof ways

const choices = (Object.keys(ways) as Way[]).map((value) => {
  const { icon: Icon, label } = ways[value]
  return {
    value,
    label: (
      <>
        <Icon aria-hidden className="size-3.5!" />
        {/* The mark of X is its name. */}
        <span className={value === 'x' ? 'sr-only' : undefined}>{label}</span>
      </>
    ),
  }
})

/** A note that is half written. It is pasted on X, or leaves by email. */
export function NoteCard() {
  const [topic, setTopic] = useState(topics[0])
  const [note, setNote] = useState(topics[0].note)
  const [way, setWay] = useState<Way>('x')
  const field = useRef<HTMLTextAreaElement>(null)
  const { to, action, done } = ways[way]

  function start(next: (typeof topics)[number]) {
    flushSync(() => {
      setTopic(next)
      setNote(next.note)
    })
    playSound('select')
    // The first gap is selected, so typing fills it in.
    const gap = next.note.match(/\[.+?\]/)
    if (gap?.index === undefined) return
    field.current?.focus({ preventScroll: true })
    field.current?.setSelectionRange(gap.index, gap.index + gap[0].length)
  }

  /**
   * X cannot be handed a message, and not everyone has a mail app, so the note
   * goes along on the clipboard either way.
   */
  async function copy() {
    try {
      await navigator.clipboard.writeText(note)
      toast.success(done)
      playSound('success')
    } catch {
      toast.error('The note could not be copied. Select it and copy it first.')
    }
  }

  const href =
    way === 'email'
      ? `mailto:${to}?subject=${encodeURIComponent(`ogimg: ${topic.name}`)}&body=${encodeURIComponent(note)}`
      : author.x

  return (
    <div className="overflow-hidden rounded-[26px] bg-panel shadow-panel">
      <fieldset className="flex flex-wrap gap-2 p-3">
        <legend className="sr-only">What it is about</legend>
        {topics.map((item) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={item === topic}
            onClick={() => start(item)}
            className="pressable h-9 rounded-full bg-tile px-3.5 font-medium text-[13.5px] text-muted-foreground transition-colors duration-150 hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background"
          >
            {item.name}
          </button>
        ))}
      </fieldset>
      <textarea
        ref={field}
        aria-label="Your note"
        rows={3}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        className="block w-full resize-none bg-transparent px-5.5 pt-3 pb-5 text-[19px] leading-[1.5] tracking-[-0.015em] outline-none selection:bg-ink/20 max-sm:min-h-44"
      />
      <div className="flex flex-wrap items-center justify-between gap-3 border-hairline border-t p-3">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3.5 gap-y-2 max-sm:w-full">
          <Segmented
            label="Send it with"
            value={way}
            options={choices}
            onChange={setWay}
            className="w-44 max-sm:w-full"
          />
          <p className="font-medium text-[14px] max-sm:px-2.5">
            <span className="sr-only">To </span>
            {to}
          </p>
        </div>
        <Button
          variant="primary"
          asChild
          className="h-11 rounded-[15px] px-5 max-sm:w-full"
        >
          <a
            href={href}
            target={way === 'x' ? '_blank' : undefined}
            rel="noreferrer"
            onClick={copy}
          >
            {action}
          </a>
        </Button>
      </div>
    </div>
  )
}
