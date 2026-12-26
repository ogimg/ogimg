import type {
  BrowserContext,
  HTTPResponse,
  Page,
  ScreenshotClip,
} from 'puppeteer-core'
import { withBrowser } from './browser'
import {
  assertPublic,
  createHostGuard,
  fetchIcon,
  type HostGuard,
} from './network'
import {
  distractions,
  findCards,
  readPage,
  readSections,
  settlePage,
  showCard,
  tidyPage,
  walkPage,
} from './page'
import {
  type Area,
  type AreaPicture,
  type Capture,
  CaptureError,
  type PagePicture,
  pageLimits,
  type Scheme,
} from './types'

const viewport = {
  width: pageLimits.width,
  height: 810,
  deviceScaleFactor: 2,
}

const wait = (time: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, time))

/** Every request a page makes is checked, not only the address typed in. */
async function guardRequests(page: Page, allowed: HostGuard) {
  await page.setRequestInterception(true)
  page.on('request', async (request) => {
    const url = new URL(request.url())
    const inline = ['data:', 'blob:', 'about:'].includes(url.protocol)
    const wanted = !distractions.test(url.hostname)
    const open =
      inline ||
      (wanted && /^https?:$/.test(url.protocol) && (await allowed(url)))
    await (open ? request.continue() : request.abort('blockedbyclient')).catch(
      () => {},
    )
  })
}

async function preparePage(page: Page, scheme: Scheme, allowed: HostGuard) {
  await page.setViewport(viewport)
  const version = (await page.browser().version()).replace(/^\D+/, '')
  // Says what it is, like other link preview bots do.
  await page.setUserAgent({
    userAgent: `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${version} Safari/537.36 ogimg-preview`,
  })
  await page.emulateMediaFeatures([
    { name: 'prefers-color-scheme', value: scheme },
    // Skips entrance animations, so nothing is caught halfway in.
    { name: 'prefers-reduced-motion', value: 'reduce' },
  ])
  await guardRequests(page, allowed)
  page.on('dialog', (dialog) => void dialog.dismiss().catch(() => {}))
}

const photograph = async (page: Page, clip?: ScreenshotClip, quality = 90) => {
  const picture = await page.screenshot({
    type: 'webp',
    quality,
    encoding: 'base64',
    ...(clip && { clip }),
  })
  return `data:image/webp;base64,${picture}`
}

/**
 * Brings back the image a site shares today. Chrome draws it, so any format
 * works and an oversized file still travels as a small one.
 */
async function captureCard(
  context: BrowserContext,
  addresses: string[],
  allowed: HostGuard,
) {
  const page = await context.newPage()
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 })
  await guardRequests(page, allowed)
  const height = await page.evaluate(showCard, addresses)
  return height ? photograph(page, { x: 0, y: 0, width: 1200, height }) : ''
}

function checkResponse(response: HTTPResponse | null, title: string) {
  if (!response) throw new CaptureError('unreachable')
  assertPublic(response.remoteAddress().ip)
  const status = response.status()
  if (status === 404 || status === 410) throw new CaptureError('missing')
  const challenge =
    /just a moment|attention required|access denied|verify you are human|security checkpoint/i
  if ([401, 403, 429].includes(status) || challenge.test(title))
    throw new CaptureError('blocked')
  if (status >= 500) throw new CaptureError('unreachable')
}

type Visit = {
  page: Page
  context: BrowserContext
  allowed: HostGuard
  /** Waits until the page looks finished and hides what floats over it. */
  settle: () => Promise<void>
}

/** Opens a page in its own private window and always closes it again. */
async function visit<T>(
  url: URL,
  scheme: Scheme,
  use: (visit: Visit) => Promise<T>,
): Promise<T> {
  const allowed = createHostGuard()
  if (!(await allowed(url))) throw new CaptureError('private')

  return withBrowser(async (browser) => {
    const context = await browser.createBrowserContext()
    try {
      const page = await context.newPage()
      await preparePage(page, scheme, allowed)
      const response = await page
        .goto(url.href, { waitUntil: 'domcontentloaded', timeout: 20_000 })
        .catch((error: Error) => {
          throw new CaptureError(
            error.name === 'TimeoutError' ? 'slow' : 'unreachable',
            error,
          )
        })
      checkResponse(response, await page.title())
      async function settle() {
        await Promise.race([
          page.waitForNetworkIdle({ idleTime: 500, concurrency: 2 }),
          wait(7000),
        ]).catch(() => {})
        await page.evaluate(settlePage)
        await wait(700)
        await page.evaluate(tidyPage)
      }
      return await use({ page, context, allowed, settle })
    } finally {
      await context.close().catch(() => {})
    }
  })
}

/** Reads a page and photographs it. `take` decides how much of it. */
const capturePicture = <T extends { image: string }>(
  url: URL,
  scheme: Scheme,
  take: (page: Page) => Promise<T>,
): Promise<Omit<Capture, 'image'> & T> =>
  visit(url, scheme, async ({ page, context, allowed, settle }) => {
    // The current share image loads while the page is still settling.
    const card = page
      .evaluate(findCards)
      .then((addresses) => captureCard(context, addresses, allowed))
      .catch(() => '')
    await settle()
    const { icons, ...details } = await page.evaluate(readPage)
    // A tab behind another one stops drawing, so its entrances never run.
    const shared = await card
    await page.bringToFront()
    const picture = await take(page)
    let icon = ''
    for (const address of icons) {
      icon = await fetchIcon(address, allowed).catch(() => '')
      if (icon) break
    }
    return { ...details, ...picture, url: page.url(), icon, card: shared }
  })

/** Brings back the top of a page, its words and its colors. */
export const captureSite = (url: URL, scheme: Scheme): Promise<Capture> =>
  capturePicture(url, scheme, async (page) => ({
    image: await photograph(page),
  }))

/** Responses above this are refused by some hosts, so tall pages compress. */
const heaviest = 3_600_000

/** Photographs a page from top to bottom and names the parts it is made of. */
export const capturePage = (url: URL, scheme: Scheme): Promise<PagePicture> =>
  capturePicture(url, scheme, async (page) => {
    // Pictures and entrances further down only start once they are seen.
    await page.evaluate(walkPage, pageLimits.height)
    await page.evaluate(settlePage, pageLimits.height)
    // Browsers cannot paint a tall page at double size in one piece.
    await page.setViewport({ ...viewport, deviceScaleFactor: 1 })
    const { width } = viewport
    const { height, sections } = await page.evaluate(
      readSections,
      pageLimits.height,
    )
    const clip = { x: 0, y: 0, width, height }
    let image = await photograph(page, clip, 72)
    if (image.length > heaviest) image = await photograph(page, clip, 40)
    return { image, width, height, sections }
  })

/** Photographs one part of a page in full detail. */
export const captureArea = (
  url: URL,
  scheme: Scheme,
  area: Area,
): Promise<AreaPicture> =>
  visit(url, scheme, async ({ page, settle }) => {
    await settle()
    await page.evaluate(walkPage, area.y + area.height)
    await page.evaluate(settlePage, area.y + area.height)
    return { image: await photograph(page, area, 88) }
  })
