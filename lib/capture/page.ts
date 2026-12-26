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

/** Resolves once fonts and the pictures down to `depth` have arrived. */
export async function settlePage(depth = window.innerHeight) {
  const pictures = [...document.images].filter((image) => {
    const box = image.getBoundingClientRect()
    return !image.complete && box.top < depth && box.width > 0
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

/** Scrolls down and back, so everything that waits to be seen has loaded. */
export async function walkPage(limit: number) {
  const pause = (time: number) =>
    new Promise((resolve) => setTimeout(resolve, time))
  document.documentElement.style.scrollBehavior = 'auto'
  // Some pages skip whatever is off screen. The photo would skip it too.
  for (const element of document.querySelectorAll<HTMLElement>('body *'))
    if (getComputedStyle(element).contentVisibility === 'auto')
      element.style.setProperty('content-visibility', 'visible', 'important')
  const step = window.innerHeight * 0.8
  for (let y = 0; y < limit; y += step) {
    if (y > document.documentElement.scrollHeight) break
    window.scrollTo(0, y)
    await pause(150)
  }
  window.scrollTo(0, 0)
  await pause(350)
}

/**
 * Splits a page into the blocks a reader would point at. Wrappers are opened
 * until something is about one screen tall, and named after its heading.
 */
export function readSections(limit: number) {
  const { innerWidth, innerHeight } = window
  const height = Math.min(
    limit,
    Math.max(innerHeight, document.documentElement.scrollHeight),
  )
  const boxOf = (element: Element) => {
    const { top, height: tall, width } = element.getBoundingClientRect()
    return { y: top + window.scrollY, height: tall, width }
  }
  const isBlock = (element: Element) => {
    const box = boxOf(element)
    const { position, visibility } = getComputedStyle(element)
    return (
      box.height >= 200 &&
      box.width >= innerWidth * 0.55 &&
      box.y < height - 100 &&
      position !== 'fixed' &&
      visibility !== 'hidden'
    )
  }
  const open = (element: Element): Element[] => {
    const blocks = [...element.children].filter(isBlock)
    const { height: tall } = boxOf(element)
    const whole = element.matches('section, header, footer, article')
    if (!blocks.length || (whole && tall < innerHeight * 1.9)) return [element]
    const covered = blocks.reduce((sum, block) => sum + boxOf(block).height, 0)
    // Columns side by side belong together. So do parts that leave big gaps.
    const stacked = covered > tall * 0.6 && covered < tall * 1.15
    if (blocks.length > 1 && !stacked && tall < innerHeight * 3)
      return [element]
    return blocks.flatMap(open)
  }
  const headings = [
    ...document.querySelectorAll('h1, h2, h3, h4, [role="heading"]'),
  ].flatMap((heading) => {
    const box = boxOf(heading)
    const words = (heading.textContent ?? '').replace(/\s+/g, ' ').trim()
    return words && box.height > 8 ? [{ words, y: box.y }] : []
  })

  const found: { y: number; end: number; footer: boolean }[] = []
  for (const element of open(document.body)) {
    const box = boxOf(element)
    const y = Math.max(0, Math.round(box.y))
    const end = Math.min(height, Math.round(box.y + box.height))
    const last = found.at(-1)
    if (last && y < last.y + (last.end - last.y) * 0.5) continue
    if (end - y < 160) continue
    found.push({ y, end, footer: element.matches('footer') })
  }

  // A page always starts with its first screen, menu bar included.
  if (!found[0] || found[0].y > innerHeight * 0.4)
    found.unshift({
      y: 0,
      end: Math.min(height, Math.max(innerHeight, found[0]?.y ?? 0)),
      footer: false,
    })
  found[0].y = 0
  // What is left between two parts is usually the title of the second one. A
  // footer has none, so what comes before it is a part of its own.
  for (let i = 1; i < found.length; i++) {
    const { end } = found[i - 1]
    const gap = found[i].y - end
    if (found[i].footer && gap >= 160)
      found.splice(i, 0, { y: end, end: found[i].y, footer: false })
    else if (gap > 0 && gap < innerHeight * 0.9) found[i].y = end
  }

  return {
    height: Math.round(height),
    sections: found.slice(0, 30).map(({ y, end, footer }, index) => {
      const heading = headings.find((item) => item.y >= y - 4 && item.y < end)
      const plain = index ? `Part ${index + 1}` : 'Top of the page'
      return {
        name: footer ? 'Footer' : heading?.words.slice(0, 60) || plain,
        y,
        height: end - y,
      }
    }),
  }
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
  const { src: address, naturalWidth: width, naturalHeight } = picture
  picture.style.cssText = 'display:block;width:1200px;height:auto'
  document.body.replaceChildren(picture)
  const height = Math.min(1500, Math.round((1200 * naturalHeight) / width))
  return { address, width, height }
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
