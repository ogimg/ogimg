import type { Metadata } from 'next'
import { ProjectsPage } from '@/components/projects/projects'

export const metadata: Metadata = {
  title: 'Projects – ogimg',
  description: 'Every Open Graph image you have made in this browser.',
  // The page only shows what is stored on the visitor's own computer.
  robots: { index: false },
}

export default function Page() {
  return <ProjectsPage />
}
