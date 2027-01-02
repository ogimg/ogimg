'use client'

import { AlertDialog } from 'radix-ui'
import { create } from 'zustand'
import { Button } from './button'

type Question = {
  title: string
  description: string
  /** Names the button that goes through with it. */
  action: string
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
        <AlertDialog.Content className="data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-98 data-[state=open]:zoom-in-97 -translate-x-1/2 -translate-y-1/2 fixed top-1/2 left-1/2 z-50 w-[min(380px,calc(100vw-32px))] rounded-[28px] bg-panel p-6 shadow-float outline-none ease-out data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:duration-140 data-[state=open]:duration-240">
          <AlertDialog.Title className="break-words font-display font-medium text-[21px] leading-tight tracking-[-0.035em]">
            {asked?.title}
          </AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-[14px] text-muted-foreground leading-relaxed">
            {asked?.description}
          </AlertDialog.Description>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <AlertDialog.Cancel asChild>
              <Button variant="tile" className="h-11 rounded-[14px]">
                Cancel
              </Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button
                variant="danger"
                onClick={() => settle(true)}
                className="h-11 rounded-[14px] bg-[#d3281a] text-white hover:bg-[#b92114]"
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
