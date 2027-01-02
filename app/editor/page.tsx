import type { Metadata } from 'next'
import { Editor } from '@/components/editor/editor'

export const metadata: Metadata = {
  title: 'Editor – ogimg',
  description:
    'Design an Open Graph image with text, screenshots, shapes and dithered backdrops, then export it as PNG, JPEG or WebP.',
  alternates: { canonical: '/editor' },
}

export default function EditorPage() {
  return <Editor />
}
