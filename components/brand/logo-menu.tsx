'use client'

import { ArrowUpRight, Download, SquareDashed, Type } from 'lucide-react'
import Link from 'next/link'
import type { ComponentProps } from 'react'
import { toast } from 'sonner'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/menu'
import { BRAND_KIT } from '@/constants/brand'
import { copyLogo } from '@/lib/site/copy-logo'
import { playSound } from '@/lib/sound'
import { LogoMark } from './logo'

async function copy(file: 'symbol' | 'wordmark') {
  try {
    await copyLogo(file)
    playSound('success')
    toast.success(`Copied the ${file} as SVG`)
  } catch {
    toast.error('The browser blocked the clipboard. Get it on the brand page.')
  }
}

/**
 * Right click on the logo, or hold it on a phone, to take it with you. Wraps
 * the link the logo is in, and hands on what a tooltip around it asks for.
 */
export const LogoMenu = (props: ComponentProps<typeof ContextMenuTrigger>) => (
  <ContextMenu>
    <ContextMenuTrigger asChild {...props} />
    <ContextMenuContent>
      <ContextMenuItem asChild>
        <a href="/" target="_blank" rel="noopener">
          <ArrowUpRight /> Open in new tab
        </a>
      </ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem onSelect={() => copy('symbol')}>
        <LogoMark className="p-0.5" /> Copy symbol as SVG
      </ContextMenuItem>
      <ContextMenuItem onSelect={() => copy('wordmark')}>
        <Type /> Copy wordmark as SVG
      </ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem asChild>
        <Link href="/brand">
          <SquareDashed /> Brand guidelines
        </Link>
      </ContextMenuItem>
      <ContextMenuItem asChild>
        <a href={BRAND_KIT} download>
          <Download /> Download brand files
        </a>
      </ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
)
