import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import RootLayout from './layout'

export const metadata = { title: 'Page not found – ogimg' }

export default function NotFound() {
  return (
    <RootLayout>
      <main className="flex min-h-dvh flex-col items-center justify-center gap-8 px-4 text-center">
        <Image src="/logo.svg" alt="ogimg" width={60} height={60} />
        <h1 className="text-5xl font-semibold tracking-tight">
          Page not found
        </h1>
        {/* This standalone document needs a full navigation into the app. */}
        <div className="flex flex-wrap justify-center gap-3">
          <a href="/" className="action">
            Go home
          </a>
          <a href="/editor" className="action primary">
            Open editor <ArrowRight size={16} />
          </a>
        </div>
      </main>
    </RootLayout>
  )
}
