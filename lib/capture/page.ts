/**
 * These functions run inside the visited page. Each one must stand alone,
 * because only its own source text is sent to the browser.
 */

/** Hosts that only add cookie notices, chat bubbles or tracking. */
export const distractions =
  /(^|\.)(cookielaw\.org|onetrust\.com|cookiebot\.com|usercentrics\.eu|trustarc\.com|privacy-center\.org|didomi\.io|iubenda\.com|osano\.com|termly\.io|intercom\.io|intercomcdn\.com|crisp\.chat|drift\.com|driftt\.com|tawk\.to|zdassets\.com|hotjar\.com|google-analytics\.com|googletagmanager\.com|doubleclick\.net|clarity\.ms|fullstory\.com|segment\.com)$/

/** Hides whatever floats over the hero: cookie notices, chat and pop-ups. */
export function tidyPage() {
  const words = /cookie|consent|gdpr|we value your privacy|accept all/i
  const view = window.innerWidth * window.innerHeight
  for (const element of document.querySelectorAll<HTMLElement>('body *')) {
    const { position } = getComputedStyle(element)
    if (position !== 'fixed' && position !== 'sticky') continue
    // Some apps scroll inside one fixed wrapper. That is the page itself.
    if (element.querySelector('h1, main, nav')) continue
    const box = element.getBoundingClientRect()
    const text = element.innerText ?? ''
    const isDialog =
      element.matches('dialog, [role="dialog"], [aria-modal="true"]') ||
      element.querySelector('[role="dialog"], [aria-modal="true"]') !== null
    const isNotice =
      words.test(`${element.id} ${element.getAttribute('class')}`) ||
      (words.test(text) && text.length < 1600)
    const isBubble =
      position === 'fixed' &&
      box.width * box.height < view * 0.03 &&
      box.bottom > window.innerHeight * 0.8 &&
      box.right > window.innerWidth * 0.8
    if (isDialog || isNotice || isBubble)
      element.style.setProperty('display', 'none', 'important')
  }
  window.scrollTo(0, 0)
}

/** Resolves once fonts and the pictures on screen have arrived. */
export async function settlePage() {
  const pictures = [...document.images].filter((image) => {
    const box = image.getBoundingClientRect()
    return !image.complete && box.top < window.innerHeight && box.width > 0
  })
  const loaded = pictures.map(
    (image) =>
      new Promise((resolve) => {
        image.addEventListener('load', resolve, { once: true })
        image.addEventListener('error', resolve, { once: true })
      }),
  )
  await Promise.race([
    Promise.all([document.fonts.ready, ...loaded]),
    new Promise((resolve) => setTimeout(resolve, 3500)),
  ])
}

/** The image a page shares today, then the places one usually lives. */
export function findCards() {
  const names = [
    'og:image:secure_url',
    'og:image',
    'og:image:url',
    'twitter:image',
  ]
  const declared = names.flatMap((name) => [
    ...document.querySelectorAll<HTMLMetaElement>(
      `meta[property="${name}"], meta[name="${name}"]`,
    ),
  ])
  const usual = [
    'og.png',
    'og-image.png',
    'og-img.png',
    'opengraph-image',
    'opengraph-image.png',
    'og.jpg',
    'og-image.jpg',
    'images/og.png',
  ].map((path) => new URL(path, location.origin).href)
  const found = declared.flatMap((meta) => {
    try {
      return meta.content ? [new URL(meta.content, location.href).href] : []
    } catch {
      return []
    }
  })
  return [...new Set([...found, ...usual])]
}

/** Shows the first address that turns out to be a picture, edge to edge. */
export async function showCard(addresses: string[]) {
  document.body.style.margin = '0'
  const load = (address: string) =>
    new Promise<HTMLImageElement | null>((resolve) => {
      const image = new Image()
      const stop = setTimeout(() => resolve(null), 5000)
      image.onload = () => {
        clearTimeout(stop)
        // Icons and tracking pixels are not covers.
        resolve(image.naturalWidth >= 300 ? image : null)
      }
      image.onerror = () => {
        clearTimeout(stop)
        resolve(null)
      }
      image.src = address
    })
  // Several can be tried at once, but the first in the list still wins.
  const pictures = await Promise.all(addresses.map(load))
  const picture = pictures.find((image) => image !== null)
  if (!picture) return null
  picture.style.cssText = 'display:block;width:1200px;height:auto'
  document.body.replaceChildren(picture)
  return Math.min(
    1500,
    Math.round((1200 * picture.naturalHeight) / picture.naturalWidth),
  )
}

/** Reads the words and colors a designer would take from the hero. */
export function readPage() {
  const probe = document.createElement('canvas')
  probe.width = 1
  probe.height = 1
  const ctx = probe.getContext('2d', { willReadFrequently: true })
  /** Any CSS color, including oklch(), as red, green, blue and alpha. */
  const parse = (color: string) => {
    if (!ctx) return [0, 0, 0, 0]
    ctx.clearRect(0, 0, 1, 1)
    ctx.fillStyle = '#0000'
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 1, 1)
    return [...ctx.getImageData(0, 0, 1, 1).data]
  }
  const hex = (rgb: number[]) =>
    `#${rgb
      .slice(0, 3)
      .map((channel) => channel.toString(16).padStart(2, '0'))
      .join('')}`
  const meta = (name: string) =>
    document
      .querySelector<HTMLMetaElement>(
        `meta[property="${name}"], meta[name="${name}"]`,
      )
      ?.content?.trim() ?? ''
  const tidy = (text: string) => text.replace(/\s+/g, ' ').trim()
  const onScreen = (element: Element) => {
    const box = element.getBoundingClientRect()
    const style = getComputedStyle(element)
    return (
      box.width > 8 &&
      box.height > 8 &&
      box.top < window.innerHeight &&
      box.bottom > 0 &&
      style.visibility !== 'hidden' &&
      Number(style.opacity) > 0.2
    )
  }

  const headings = [
    ...document.querySelectorAll<HTMLElement>('h1, h2, [role="heading"]'),
  ]
    .filter(onScreen)
    .map((element) => ({
      element,
      text: tidy(element.getAttribute('aria-label') || element.innerText || ''),
      size: Number.parseFloat(getComputedStyle(element).fontSize),
    }))
    // Letters animated one by one can read back as a single endless word.
    .filter(
      ({ text }) =>
        text.length > 2 && !text.split(' ').some((word) => word.length > 24),
    )
    .sort((a, b) => b.size - a.size)
  const heading = headings[0]
  const style = getComputedStyle(heading?.element ?? document.body)

  let paper = ''
  for (
    let element: Element | null = heading?.element ?? document.body;
    element;
    element = element.parentElement
  ) {
    const color = parse(getComputedStyle(element).backgroundColor)
    if (color[3] > 230) {
      paper = hex(color)
      break
    }
  }

  let accent = ''
  let best = 0
  const vivid = (color: number[]) =>
    Math.max(...color.slice(0, 3)) - Math.min(...color.slice(0, 3))
  for (const element of document.querySelectorAll('a, button')) {
    if (!onScreen(element)) continue
    const color = parse(getComputedStyle(element).backgroundColor)
    const box = element.getBoundingClientRect()
    const area = Math.min(box.width * box.height, 16_000)
    const score = color[3] > 200 ? vivid(color) * Math.sqrt(area) : 0
    if (vivid(color) > 70 && score > best) {
      best = score
      accent = hex(color)
    }
  }
  const theme = parse(meta('theme-color') || '#0000')
  if (!accent && theme[3] > 200 && vivid(theme) > 70) accent = hex(theme)

  const icons = [
    ...document.querySelectorAll<HTMLLinkElement>(
      'link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="apple-touch-icon-precomposed"]',
    ),
  ]
    .map((link) => ({
      href: link.href,
      size: link.rel.startsWith('apple')
        ? 180
        : link.type.includes('svg') || link.href.endsWith('.svg')
          ? 170
          : Number.parseInt(link.sizes?.value || '16', 10) || 16,
    }))
    .sort((a, b) => b.size - a.size)
    .map(({ href }) => href)

  return {
    headline: heading?.text ?? '',
    title: tidy(meta('og:title') || document.title),
    description: tidy(meta('og:description') || meta('description')),
    font: style.fontFamily,
    ink: hex(parse(style.color)),
    paper,
    accent,
    icons: [...icons, `${location.origin}/favicon.ico`].slice(0, 3),
  }
}
