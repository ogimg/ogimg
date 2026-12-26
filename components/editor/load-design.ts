import { setAssetResolver } from '@/lib/editor/assets'
import { listDesigns, readAsset } from '@/lib/editor/storage'
import { fromTemplate } from '@/lib/editor/store'
import { findTemplate, templates } from '@/lib/editor/templates'
import type { Design } from '@/lib/editor/types'
import { prepareDesign } from '@/lib/render'

/**
 * Picks the design to open: one named in the address, then the most recent
 * one, then the first template.
 */
export async function loadInitialDesign(): Promise<Design> {
  setAssetResolver(readAsset)
  const url = new URL(window.location.href)
  const template = findTemplate(url.searchParams.get('template'))
  const wanted = url.searchParams.get('design')
  if (url.search) {
    // A reload should resume the edited design, not start the template again.
    window.history.replaceState(null, '', url.pathname)
  }
  if (template) return prepareDesign(fromTemplate(template.design))

  const saved = await listDesigns().catch(() => [])
  const match = saved.find((item) => item.id === wanted) ?? saved[0]
  return prepareDesign(match?.design ?? fromTemplate(templates[0].design))
}
