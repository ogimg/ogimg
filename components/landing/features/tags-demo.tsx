'use client'

import { useState } from 'react'
import { CodeBlock } from '@/components/code-block'
import { CopyButton } from '@/components/copy-button'
import { Segmented } from '@/components/fields'
import { htmlTags, nextMetadata } from '@/lib/editor/snippets'

type Language = 'html' | 'next'

const meta = {
  title: 'Drafts now sync while you type',
  description: 'Offline edits merge by themselves.',
  url: 'https://yoursite.com/changelog',
  image: 'https://yoursite.com/og.png',
  width: 1200,
  height: 630,
}

const files: Record<Language, { label: string; file: string }> = {
  next: { label: 'Next.js', file: 'app/changelog/page.tsx' },
  html: { label: 'HTML', file: 'changelog.html' },
}

/** The finished tags, in the form your project needs. */
export function TagsDemo() {
  const [language, setLanguage] = useState<Language>('next')
  const code = language === 'html' ? htmlTags(meta) : nextMetadata(meta)
  return (
    <div className="min-w-0 overflow-hidden rounded-[22px] bg-panel shadow-float">
      <div className="flex items-center gap-3 border-hairline border-b p-2">
        <Segmented<Language>
          label="Code"
          value={language}
          options={(['next', 'html'] as const).map((value) => ({
            value,
            label: files[value].label,
          }))}
          onChange={setLanguage}
          className="w-44 shrink-0"
        />
        <span className="min-w-0 flex-1 truncate font-mono text-faint text-xs max-sm:invisible">
          {files[language].file}
        </span>
        <CopyButton text={code} variant="ghost" />
      </div>
      <CodeBlock
        numbered
        code={code}
        className="h-[356px] py-4 pl-2 text-[13px] leading-[1.75]"
      />
    </div>
  )
}
