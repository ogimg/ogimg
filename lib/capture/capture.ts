import type { BrowserContext, HTTPResponse, Page } from 'puppeteer-core'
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
  settlePage,
  showCard,
  tidyPage,
} from './page'
import { type Capture, CaptureError, type Scheme } from './types'

const viewport = { width: 1440, height: 810, deviceScaleFactor: 2 }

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

const photograph = async (
  page: Page,
  clip?: { width: number; height: number },
) => {
  const picture = await page.screenshot({
    type: 'webp',
    quality: 90,
    encoding: 'base64',
    ...(clip && { clip: { x: 0, y: 0, ...clip } }),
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
  return height ? photograph(page, { width: 1200, height }) : ''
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

/** Opens a page and brings back its hero, its words and its colors. */
export async function captureSite(url: URL, scheme: Scheme): Promise<Capture> {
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
      // The current share image loads while the page is still settling.
      const card = page
        .evaluate(findCards)
        .then((addresses) => captureCard(context, addresses, allowed))
        .catch(() => '')
      await Promise.race([
        page.waitForNetworkIdle({ idleTime: 500, concurrency: 2 }),
        wait(7000),
      ]).catch(() => {})
      await page.evaluate(settlePage)
      await wait(700)
      await page.evaluate(tidyPage)
      const { icons, ...details } = await page.evaluate(readPage)
      const image = await photograph(page)
      let icon = ''
      for (const address of icons) {
        icon = await fetchIcon(address, allowed).catch(() => '')
        if (icon) break
      }
      return { ...details, url: page.url(), image, icon, card: await card }
    } finally {
      await context.close().catch(() => {})
    }
  })
}
