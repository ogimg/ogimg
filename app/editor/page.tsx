import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { SidePanel } from "@/components/layouts/SidePanel"

export default function EditorPage() {
  return (
    <div className="flex h-screen w-screen flex-col bg-white font-sans dark:bg-black">
      <header className="flex items-center justify-between border-b border-border px-4 py-2">
        <div className="text-sm font-medium text-black dark:text-zinc-50">Editor</div>
        <Button asChild size="sm" className="rounded-full">
          <Link href="/" className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Go Back to Home
          </Link>
        </Button>
      </header>

      <main className="flex-1 overflow-hidden">
        <SidePanel className="h-full w-full" />
      </main>

      <div className="h-4" />
    </div>
  )
}
