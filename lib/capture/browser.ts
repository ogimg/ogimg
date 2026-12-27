import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import type { Browser } from 'puppeteer-core'
import { CaptureError } from './types'

const installed: Partial<Record<NodeJS.Platform, string[]>> = {
  darwin: [
    'Google Chrome',
    'Google Chrome Beta',
    'Google Chrome Canary',
    'Chromium',
    'Brave Browser',
    'Microsoft Edge',
    'Arc',
  ].flatMap((name) =>
    ['', homedir()].map(
      (root) => `${root}/Applications/${name}.app/Contents/MacOS/${name}`,
    ),
  ),
  linux: [
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/snap/bin/chromium',
    '/usr/bin/microsoft-edge',
  ],
  win32: ['PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA'].flatMap(
    (folder) => [
      `${process.env[folder]}\\Google\\Chrome\\Application\\chrome.exe`,
      `${process.env[folder]}\\Microsoft\\Edge\\Application\\msedge.exe`,
    ],
  ),
}

/** Uses the Chrome on this computer, or the serverless build on Vercel. */
async function launch(): Promise<Browser> {
  const { default: puppeteer } = await import('puppeteer-core')
  if (process.env.VERCEL) {
    const { default: chromium } = await import('@sparticuz/chromium')
    return puppeteer.launch({
      args: await puppeteer.defaultArgs({
        args: chromium.args,
        headless: 'shell',
      }),
      executablePath: await chromium.executablePath(),
      headless: 'shell',
    })
  }
  const executablePath =
    process.env.CHROME_PATH ??
    installed[process.platform]?.find((path) =>
      existsSync(/* turbopackIgnore: true */ path),
    )
  if (!executablePath) throw new CaptureError('unavailable')
  return puppeteer.launch({ executablePath, args: ['--hide-scrollbars'] })
}

const maxPages = 3
const idleTime = 45_000

let running: Promise<Browser> | undefined
let pages = 0
let closing: NodeJS.Timeout | undefined

function openBrowser() {
  if (running) return running
  const started = launch()
  running = started
  const forget = () => {
    if (running === started) running = undefined
  }
  started.then((browser) => browser.once('disconnected', forget), forget)
  return started
}

/**
 * Lends out a browser. One process serves every capture and closes itself
 * when nobody has needed it for a while.
 */
export async function withBrowser<T>(work: (browser: Browser) => Promise<T>) {
  if (pages >= maxPages) throw new CaptureError('busy')
  pages++
  clearTimeout(closing)
  try {
    return await work(await openBrowser())
  } finally {
    pages--
    if (!pages) {
      closing = setTimeout(() => {
        void running?.then((browser) => browser.close()).catch(() => {})
      }, idleTime)
      closing.unref()
    }
  }
}
