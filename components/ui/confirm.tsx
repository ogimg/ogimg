'use client'

import { AlertDialog } from 'radix-ui'
import { create } from 'zustand'
import { DesignCover } from '@/components/design-cover'
import type { Design } from '@/lib/editor/types'
import { cn } from '@/lib/utils'
import { Button } from './button'

type Question = {
  title: string
  description: string
  /** Names the button that goes through with it. */
  action: string
  /** What it is about, shown above the words so nobody picks the wrong one. */
  designs?: Design[]
}

type Asked = Question & { answer: (yes: boolean) => void }

const useAsked = create<{ open: boolean; asked: Asked | null }>(() => ({
  open: false,
  asked: null,
}))

/** Asks before something is lost. Resolves to whether the person said yes. */
export const confirm = (question: Question) =>
  new Promise<boolean>((resolve) => {
    useAsked.getState().asked?.answer(false)
    // A menu that asked closes first, so it does not take the focus back.
    setTimeout(() =>
      useAsked.setState({
        open: true,
        asked: { ...question, answer: resolve },
      }),
    )
  })

function settle(yes: boolean) {
  useAsked.getState().asked?.answer(yes)
  useAsked.setState({ open: false })
}

/** One cover, or a small stack of them with the first in front. */
function Covers({ designs }: { designs: Design[] }) {
  const behind = Math.min(designs.length, 3) - 1
  return (
    <div className="relative" style={{ paddingTop: behind * 9 }}>
      {designs.slice(0, 3).map((design, index) => (
        <div
          key={design.id}
          className={cn('inset-x-0', index ? 'absolute' : 'relative')}
          style={{
            top: index ? (behind - index) * 9 : undefined,
            zIndex: 3 - index,
            scale: 1 - index * 0.07,
            transformOrigin: 'top',
          }}
        >
          <DesignCover
            design={design}
            className="rounded-[22px] shadow-[0_2px_10px_rgb(11_11_40/0.14)]"
          />
        </div>
      ))}
    </div>
  )
}

/** The one dialog every question is shown in. */
export function Confirmer() {
  const { open, asked } = useAsked()
  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) settle(false)
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/35 backdrop-blur-[6px] duration-200 data-[state=closed]:pointer-events-none data-[state=closed]:animate-out data-[state=open]:animate-in dark:bg-black/60" />
        {/* The cover and the buttons share their edges, 10px from the rim. */}
        <AlertDialog.Content className="data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-98 data-[state=open]:zoom-in-97 -translate-x-1/2 -translate-y-1/2 fixed top-1/2 left-1/2 z-50 w-[min(356px,calc(100vw-32px))] rounded-[32px] bg-panel p-2.5 text-center shadow-float outline-none ease-out data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:duration-140 data-[state=open]:duration-240">
          {asked?.designs && <Covers designs={asked.designs} />}
          <div className="px-4 pt-5 pb-6">
            <AlertDialog.Title className="text-balance break-words font-display font-medium text-[20px] leading-[1.2] tracking-[-0.035em]">
              {asked?.title}
            </AlertDialog.Title>
            <AlertDialog.Description className="mt-2 text-balance text-[14px] text-muted-foreground leading-[1.5]">
              {asked?.description}
            </AlertDialog.Description>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <AlertDialog.Cancel asChild>
              <Button variant="tile" size="lg" className="rounded-[22px]">
                Cancel
              </Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button
                variant="primary"
                size="lg"
                onClick={() => settle(true)}
                // The main button, in the color of something that is lost.
                className="rounded-[22px] [--primary-foreground:#fff] [--primary:#d8321f]"
              >
                {asked?.action}
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
