'use client'

import { cn } from "@/lib/utils"

type SidePanelProps = {
  className?: string
}

export function SidePanel({ className }: SidePanelProps) {
  return (
    <div className={cn("flex h-full w-full", className)}>
      <div className="h-full w-70  border-r border-border bg-muted/40 p-4">
        {/* Left panel content */}
      </div>

      <div className="h-full flex-1 bg-background" />

      <div className="h-full w-70  border-l border-border bg-muted/40 p-4">
        {/* Right panel content */}
      </div>
    </div>
  )
}

