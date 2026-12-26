'use client'

import { useEffect, useState } from 'react'
import { CopyButton } from '@/components/copy-button'

/** Copies the code of a drawing, for pasting into Figma or a component. */
export function CopySvg({ path }: { path: string }) {
  const [code, setCode] = useState('')
  useEffect(() => {
    // Ready before the press: Safari only allows a copy inside the click.
    let current = true
    fetch(path)
      .then((response) => response.text())
      .then((text) => current && setCode(text.trim()))
      .catch(() => {})
    return () => {
      current = false
    }
  }, [path])
  return (
    <CopyButton
      text={code}
      variant="ghost"
      disabled={!code}
      aria-label="Copy the SVG code"
    />
  )
}
