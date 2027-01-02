'use client'

import { useEffect, useState } from 'react'
import { getAsset, subscribeAssets } from '@/lib/editor/assets'

/** A stored picture as a plain image. Shows `children` until it is ready. */
export function AssetImage({
  asset,
  className,
  children = null,
}: {
  asset: string
  className?: string
  children?: React.ReactNode
}) {
  const [source, setSource] = useState('')
  useEffect(() => {
    const read = () => setSource((asset && getAsset(asset)?.src) || '')
    read()
    return subscribeAssets(read)
  }, [asset])
  if (!source) return children
  // biome-ignore lint/performance/noImgElement: the picture is already in memory.
  return <img src={source} alt="" draggable={false} className={className} />
}
