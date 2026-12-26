import { setAssetResolver } from '@/lib/editor/assets'
import { createDesign } from '@/lib/editor/create'
import { listDesigns, readAsset } from '@/lib/editor/storage'
import { fromTemplate } from '@/lib/editor/store'
import { findTemplate } from '@/lib/editor/templates'
import type { Design } from '@/lib/editor/types'
import { prepareDesign } from '@/lib/render'

/**
 * Picks the design to open: a link to capture, a new canvas, a template or a
 * saved design named in the address, then the most recent one. A first visit starts blank,
 * where the start card takes over.
 */
export async function loadInitialDesign(): Promise<{
  design: Design
  /** A site to open as soon as the editor is ready. */
  link: string
}> {
  setAssetResolver(readAsset)
  const url = new URL(window.location.href)
  const template = findTemplate(url.searchParams.get('template'))
  const wanted = url.searchParams.get('design')
  const link = url.searchParams.get('url') ?? ''
  if (link || url.searchParams.has('new'))
    return { design: createDesign(), link }
  if (template)
    return { design: await prepareDesign(fromTemplate(template.design)), link }

  const saved = await listDesigns().catch(() => [])
  const match = saved.find((item) => item.id === wanted) ?? saved[0]
  return { design: await prepareDesign(match?.design ?? createDesign()), link }
}
