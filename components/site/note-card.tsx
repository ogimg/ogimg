'use client'

import { Github, Mail } from 'lucide-react'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { RiTwitterXLine } from 'react-icons/ri'
import { toast } from 'sonner'
import { Segmented } from '@/components/fields'
import { Button } from '@/components/ui/button'
import { SOCIAL_LINKS } from '@/constants/site'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'

export type Topic = {
  name: string
  /** The subject of an email, and the title of an issue. */
  subject: string
  /** How the note starts. What is in brackets is left to the person. */
  note: string
  /** What choosing it means, in one line. */
  about?: string
  /** The last line. When only this differs, the rest of the note is kept. */
  end?: string
}

const { author } = SOCIAL_LINKS

/** The ways a note can leave. */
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
  github: {
    label: 'GitHub',
    icon: Github,
    to: 'A public issue',
    action: 'Open the issue',
    done: 'Opening GitHub. The note is copied too.',
  },
}

type Way = keyof typeof ways

const choiceOf = (value: Way) => {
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
}

const fullNote = ({ note, end }: Topic) => (end ? `${note}\n\n${end}` : note)

type NoteCardProps = {
  topics: Topic[]
  /** What the topics are, for people who cannot see them. */
  legend: string
  by?: Way[]
}

/** A note that is half written. It is pasted on X, or leaves another way. */
export function NoteCard({
  topics,
  legend,
  by = ['x', 'email'],
}: NoteCardProps) {
  const [topic, setTopic] = useState(topics[0])
  const [note, setNote] = useState(fullNote(topics[0]))
  const [way, setWay] = useState<Way>(by[0])
  const field = useRef<HTMLTextAreaElement>(null)
  const { to, action, done } = ways[way]

  function start(next: Topic) {
    playSound('select')
    if (topic.end && next.end && note.includes(topic.end)) {
      setTopic(next)
      setNote(note.replace(topic.end, next.end))
      return
    }
    flushSync(() => {
      setTopic(next)
      setNote(fullNote(next))
    })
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

  const title = encodeURIComponent(topic.subject)
  const body = encodeURIComponent(note)
  const href = {
    x: author.x,
    email: `mailto:${to}?subject=${title}&body=${body}`,
    github: `${SOCIAL_LINKS.githubIssues}/new?title=${title}&body=${body}`,
  }[way]

  return (
    <div className="overflow-hidden rounded-[26px] bg-panel shadow-panel">
      <fieldset className="flex flex-wrap gap-2 p-3">
        <legend className="sr-only">{legend}</legend>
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
      {topic.about && (
        <p className="px-5.5 pb-2 text-[14px] text-muted-foreground">
          {topic.about}
        </p>
      )}
      <textarea
        ref={field}
        aria-label="Your note"
        // It would underline our own name.
        spellCheck={false}
        rows={fullNote(topic).split('\n').length + 1}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        className="field-sizing-content block min-h-30 w-full resize-none bg-transparent px-5.5 pt-3 pb-5 text-[19px] leading-[1.5] tracking-[-0.015em] outline-none selection:bg-ink/20 max-sm:min-h-44"
      />
      <div className="flex flex-wrap items-center justify-between gap-3 border-hairline border-t p-3">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3.5 gap-y-2 max-sm:w-full">
          <Segmented
            label="Send it with"
            value={way}
            options={by.map(choiceOf)}
            onChange={setWay}
            className={cn('max-sm:w-full', by.length > 2 ? 'w-64' : 'w-44')}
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
            target={way === 'email' ? undefined : '_blank'}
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
