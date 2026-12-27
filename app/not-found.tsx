import Link from 'next/link'
import { Logo } from '@/components/brand/logo'
import { Rails } from '@/components/layout/hairline'

export default function NotFound() {
  return (
    <Rails>
      <main className="grid min-h-svh content-center justify-items-center gap-6 px-6 text-center">
        <Logo />
        <h1 className="font-display font-medium text-[clamp(40px,7vw,76px)] leading-[0.96] tracking-[-0.05em]">
          Nothing is cooking here
        </h1>
        <p className="text-[17px] text-muted-foreground">
          This page does not exist, or it has moved.
        </p>
        <Link
          href="/"
          className="pressable lit inline-flex h-12 items-center rounded-2xl px-5.5 font-medium text-[15px]"
        >
          Go to the homepage
        </Link>
      </main>
    </Rails>
  )
}
