import { imageHues, imagePalette } from '../render/palette'
import { layoutText, loadFont, refitText } from '../render/text'
import { loadAssets } from './assets'
import { contrast, hexToRgb, luminance, mix, readableInk } from './color'
import {
  createDesign,
  createImage,
  createText,
  defaultBackdrop,
  noEffect,
  sceneBackdrop,
} from './create'
import { framedHeight } from './frames'
import { placeholderTitle } from './subject'
import type {
  Backdrop,
  Design,
  ImageLayer,
  Layer,
  Subject,
  TextLayer,
} from './types'

export type Look = { id: string; name: string; design: Design }

/** The site's own Open Graph image, untouched, as a look of its own. */
export const cardLookId = 'card'

/** Looks are drawn at this size, then resized to the canvas in use. */
const width = 1200
const height = 630

type Colors = {
  dark: boolean
  /** The brand color, or a neutral when the site has none. */
  tint: string
  second: string
  paper: string
  ink: string
  muted: string
}

/** Whether two colors are different enough to be worth mixing. */
const differs = (a: string, b: string) => {
  const [first, other] = [hexToRgb(a), hexToRgb(b)]
  return first.some((channel, i) => Math.abs(channel - other[i]) > 60)
}

function readColors({
  page,
  asset,
  icon,
  accent,
  paper,
  ink,
  site,
}: Subject): Colors {
  // Colors always come from the site itself, whichever picture is in use.
  const source = page?.asset ?? asset
  const palette = imagePalette(source)
  // A site's own buttons say most about its brand, and its icon comes next.
  // The page itself only counts when a color covers a real part of it.
  const wide = imageHues(source).filter(
    ({ share }) => share > (site ? 0.05 : 0),
  )
  const brand = icon ? imageHues(icon).find(({ share }) => share > 0.12) : null
  const tint = accent || brand?.color || wide[0]?.color || ''
  const second =
    wide.find(({ color }) => !tint || differs(color, tint))?.color ?? tint
  // Uploads have no page behind them, so their edges set the mood.
  const base = site ? paper : (palette[0] ?? paper)
  const dark = luminance(base) < 0.2
  // A heading caught mid-animation can report a color nobody could read.
  const text = site && contrast(ink, base) > 4 ? ink : readableInk(base)
  return {
    dark,
    tint: tint || (dark ? '#8b8f9c' : '#4b4f5e'),
    second: second || (dark ? '#6c7080' : '#8d92a3'),
    paper: base,
    ink: text,
    muted: mix(text, base, 0.35),
  }
}

type TextOptions = Partial<TextLayer> & {
  width: number
  size: number
  lines: number
}

/**
 * Sets text as large as it can go without breaking a word, then evens out the
 * line lengths. Returns nothing when even `least` of the size is too large.
 */
function fitText(
  value: string,
  { lines, ...options }: TextOptions,
  least = 0.4,
) {
  const start = createText({ text: value, sizing: 'wrap', ...options })
  const fits = (item: TextLayer) => {
    const set = layoutText(item).lines
    return (
      set.length <= lines && set.map((line) => line.text).join(' ') === value
    )
  }
  let layer = start
  while (!fits(layer) && layer.size > start.size * least)
    layer = { ...layer, size: layer.size * 0.95 }
  if (!fits(layer)) return null

  const count = layoutText(layer).lines.length
  let low = layer.width * 0.4
  let high = layer.width
  for (let i = 0; count > 1 && i < 8; i++) {
    const middle = (low + high) / 2
    const trial = { ...layer, width: middle }
    if (fits(trial) && layoutText(trial).lines.length === count) high = middle
    else low = middle
  }
  return { ...layer, width: Math.ceil(high) + 2 }
}

/** Stacks layers in a column and returns them with their positions set. */
function column(
  items: { layer: TextLayer | ImageLayer; gap?: number }[],
  {
    x,
    align,
    top,
    middle,
    bottom,
  }: {
    x: number
    align: 'left' | 'center'
    top?: number
    middle?: number
    bottom?: number
  },
): { layers: Layer[]; end: number } {
  const measured = items.map(({ layer, gap = 0 }) => ({
    gap,
    layer: layer.type === 'text' ? refitText({ ...layer, align }) : layer,
  }))
  const total = measured.reduce((sum, { layer, gap }, i) => {
    return sum + layer.height + (i < measured.length - 1 ? gap : 0)
  }, 0)
  let y =
    top ??
    (middle !== undefined ? middle - total / 2 : (bottom ?? height) - total)
  const layers = measured.map(({ layer, gap }) => {
    const placed = {
      ...layer,
      x: align === 'left' ? x + layer.width / 2 : x,
      y: y + layer.height / 2,
    }
    y += layer.height + gap
    return placed
  })
  return { layers, end: y }
}

/** What every look is given to work with. */
function createKit(subject: Subject) {
  const colors = readColors(subject)
  const portrait = subject.ratio < 0.8

  const headline = (options: TextOptions) => {
    const words = {
      name: 'Headline',
      font: subject.font,
      weight: ['newsreader', 'instrument'].includes(subject.font) ? 450 : 600,
      tracking: subject.font === 'mono' ? -0.05 : -0.045,
      lineHeight: 1.02,
      color: colors.ink,
      ...options,
    }
    const text = subject.title || placeholderTitle
    return {
      // A title with an endless word still appears, broken where it must be.
      layer:
        fitText(text, words) ??
        createText({
          ...words,
          text,
          sizing: 'wrap',
          size: words.size * 0.4,
        }),
    }
  }
  /** Supporting text stays readable, so what cannot fit is left out. */
  const small = (
    name: 'Description' | 'Site',
    value: string,
    options: TextOptions,
  ) => {
    const layer =
      value &&
      fitText(
        value,
        {
          name,
          font: 'geist',
          weight: 400,
          tracking: -0.02,
          lineHeight: 1.35,
          color: colors.muted,
          ...options,
        },
        0.85,
      )
    return layer ? [{ layer }] : []
  }
  const icon = (size: number, gap: number) =>
    subject.icon
      ? [
          {
            gap,
            layer: createImage({
              asset: subject.icon,
              ratio: 1,
              name: 'Site icon',
              width: size,
              radius: size * 0.23,
              shadow: 0,
            }),
          },
        ]
      : []

  /** The picture in its glass border, sized to fit a box. */
  const screen = (
    box: { x: number; width: number; height?: number },
    patch: Partial<ImageLayer> = {},
  ) => {
    const layer = createImage({
      asset: subject.asset,
      ratio: subject.ratio,
      name: subject.site ? 'Website' : 'Screenshot',
      width: Math.min(box.width, (box.height ?? 9999) * subject.ratio),
      radius: 20,
      shadow: 46,
      frame: 'glass',
      ...patch,
      x: box.x,
    })
    return { ...layer, height: framedHeight(layer) }
  }

  const mesh = (): Partial<Backdrop> => {
    const { tint, second, dark } = colors
    const deep = mix(tint, '#07070c', 0.82)
    return {
      kind: 'gradient',
      gradient: {
        type: 'mesh',
        angle: 135,
        stops: dark
          ? [
              deep,
              mix(tint, '#07070c', 0.45),
              '#07070c',
              mix(second, '#07070c', 0.6),
            ]
          : [
              mix(tint, '#ffffff', 0.9),
              mix(tint, '#ffffff', 0.5),
              mix(second, '#ffffff', 0.62),
              '#ffffff',
            ],
      },
      grain: 10,
    }
  }
  const onMesh = colors.dark ? '#ffffff' : mix(colors.tint, '#07070c', 0.86)

  return {
    ...subject,
    colors,
    portrait,
    headline,
    small,
    icon,
    screen,
    mesh,
    onMesh,
  }
}

type Kit = ReturnType<typeof createKit>

type Recipe = {
  id: string
  name: string
  /** Answers with nothing when the subject lacks what it needs. */
  draw: (kit: Kit) => { backdrop: Partial<Backdrop>; layers: Layer[] } | null
}

const recipes: Recipe[] = [
  {
    id: 'edge',
    name: 'Edge',
    draw: ({ screen, colors: { tint, dark }, portrait }) => {
      const picture = screen(
        { x: 0, width: portrait ? 520 : 1190 },
        { radius: 28, edge: 17, shadow: 40, edgeOpacity: dark ? 22 : 34 },
      )
      // Runs off the right and the bottom, so the hero stays large.
      return {
        backdrop: {
          kind: 'gradient',
          gradient: {
            type: 'linear',
            angle: 135,
            stops: dark
              ? [mix(tint, '#ffffff', 0.3), tint, mix(tint, '#07070c', 0.62)]
              : [mix(tint, '#ffffff', 0.9), mix(tint, '#ffffff', 0.42), tint],
          },
          grain: 8,
        },
        layers: [
          {
            ...picture,
            x: portrait ? width / 2 : 104 + picture.width / 2,
            y: 88 + picture.height / 2,
          },
        ],
      }
    },
  },
  {
    id: 'framed',
    name: 'Framed',
    draw: ({ screen, mesh, portrait }) => {
      const picture = portrait
        ? screen({ x: 600, width: 400 })
        : screen({ x: 600, width: 920, height: 490 })
      // A tall picture runs off the bottom, so it stays large enough to read.
      const y = portrait ? 64 + picture.height / 2 : height / 2
      return { backdrop: mesh(), layers: [{ ...picture, y }] }
    },
  },
  {
    id: 'rise',
    name: 'Rise',
    draw: ({
      headline,
      small,
      screen,
      mesh,
      onMesh,
      description,
      portrait,
    }) => {
      const title = headline({ width: 940, size: 66, lines: 2, color: onMesh })
      const short = layoutText(title.layer).lines.length === 1
      const words = column(
        [
          { ...title, gap: 14 },
          ...small('Description', portrait ? '' : description, {
            width: 760,
            size: 25,
            lines: short ? 2 : 1,
            color: onMesh,
            opacity: 70,
          }),
        ],
        { x: 600, align: 'center', top: 54 },
      )
      const picture = screen({ x: 600, width: portrait ? 380 : 920 })
      const top = Math.max(words.end + 36, 228)
      return {
        backdrop: mesh(),
        layers: [...words.layers, { ...picture, y: top + picture.height / 2 }],
      }
    },
  },
  {
    id: 'split',
    name: 'Split',
    draw: ({ headline, small, icon, screen, colors, site, portrait }) => ({
      backdrop: {
        kind: 'solid',
        color: mix(colors.paper, colors.tint, colors.dark ? 0.12 : 0.08),
      },
      layers: [
        ...column(
          [...icon(60, 30), headline({ width: 470, size: 76, lines: 4 })],
          { x: 72, align: 'left', middle: 300 },
        ).layers,
        ...column(small('Site', site, { width: 440, size: 24, lines: 1 }), {
          x: 74,
          align: 'left',
          bottom: 572,
        }).layers,
        portrait
          ? { ...screen({ x: 900, width: 380 }), y: 470 }
          : { ...screen({ x: 1030, width: 900 }), y: 330 },
      ],
    }),
  },
  {
    id: 'pair',
    name: 'Pair',
    // The page with its Open Graph image in front, for a site that has both.
    draw: ({ screen, mesh, page, card }) => {
      if (!page || !card) return null
      const back = screen(
        { x: 500, width: 840 },
        { asset: page.asset, ratio: page.ratio, rotation: -4 },
      )
      const front = screen(
        { x: 852, width: 560 },
        { ...card, name: 'OG image', rotation: 5, shadow: 64 },
      )
      return {
        backdrop: mesh(),
        layers: [
          { ...back, y: 60 + back.height / 2 },
          { ...front, y: Math.max(400, 590 - front.height / 2) },
        ],
      }
    },
  },
  {
    id: 'print',
    name: 'Print',
    draw: ({ headline, small, colors, asset, site }) => {
      const legible = contrast(colors.tint, colors.paper) > 2.2
      return {
        backdrop: {
          kind: 'image',
          asset,
          color: colors.paper,
          clear: 'left',
          blur: 24,
          effect: {
            kind: 'dither',
            cell: 4,
            ink: legible ? colors.tint : colors.ink,
            paper: colors.paper,
            color: false,
          },
        },
        layers: [
          ...column([headline({ width: 470, size: 84, lines: 4 })], {
            x: 70,
            align: 'left',
            middle: site ? 290 : 315,
          }).layers,
          ...column(small('Site', site, { width: 440, size: 26, lines: 1 }), {
            x: 74,
            align: 'left',
            bottom: 572,
          }).layers,
        ],
      }
    },
  },
  {
    id: 'backlit',
    name: 'Backlit',
    draw: ({ screen, asset, colors }) => ({
      backdrop: {
        kind: 'image',
        asset,
        color: colors.paper,
        blur: 52,
        effect: noEffect,
        grain: 12,
        vignette: colors.dark ? 30 : 0,
      },
      layers: [
        {
          ...screen(
            { x: 600, width: 920, height: 500 },
            { radius: 24, shadow: 60 },
          ),
          y: 315,
        },
      ],
    }),
  },
  {
    id: 'tilt',
    name: 'Tilt',
    draw: ({ headline, small, screen, colors, site, portrait }) => {
      const night = mix(colors.tint, '#07070c', 0.9)
      return {
        backdrop: {
          kind: 'gradient',
          gradient: {
            type: 'radial',
            angle: 90,
            stops: [
              mix(colors.tint, '#07070c', 0.3),
              mix(colors.tint, '#07070c', 0.72),
              night,
            ],
          },
          grain: 12,
        },
        layers: [
          {
            ...screen(
              { x: portrait ? 900 : 890, width: portrait ? 300 : 780 },
              { tiltY: -26, tiltX: 9, shadow: 70, edgeOpacity: 20 },
            ),
            y: portrait ? 330 : 320,
          },
          ...column(
            [
              headline({
                width: 440,
                size: 70,
                lines: 4,
                color: '#ffffff',
              }),
            ],
            { x: 72, align: 'left', middle: 300 },
          ).layers,
          ...column(
            small('Site', site, {
              width: 440,
              size: 24,
              lines: 1,
              color: '#ffffff',
              opacity: 65,
            }),
            { x: 74, align: 'left', bottom: 572 },
          ).layers,
        ],
      }
    },
  },
  {
    id: 'poster',
    name: 'Poster',
    draw: ({ headline, small, icon, colors, accent, site }) => {
      const color = accent || colors.ink
      const ink = readableInk(color)
      return {
        backdrop: { kind: 'solid', color, grain: 8 },
        layers: [
          ...column(icon(76, 0), { x: 72, align: 'left', top: 68 }).layers,
          ...column(
            [
              {
                ...headline({ width: 1040, size: 116, lines: 3, color: ink }),
                gap: 22,
              },
              ...small('Site', site, {
                width: 600,
                size: 28,
                lines: 1,
                color: ink,
                opacity: 75,
              }),
            ],
            { x: 70, align: 'left', bottom: 566 },
          ).layers,
        ],
      }
    },
  },
  {
    id: 'clouds',
    name: 'Clouds',
    draw: ({ headline, small, icon, colors, description }) => {
      const legible = contrast(colors.tint, colors.paper) > 2.2
      const title = headline({ width: 1000, size: 68, lines: 2 })
      const short = layoutText(title.layer).lines.length === 1
      const scene = sceneBackdrop(
        'clouds',
        legible ? colors.tint : colors.ink,
        colors.paper,
        { density: 46, seed: 5, clear: 'bottom' },
      )
      return {
        backdrop: scene,
        layers: [
          ...column(icon(68, 0), { x: 74, align: 'left', top: 66 }).layers,
          ...column(
            [
              { ...title, gap: 14 },
              // The clouds reach lower than two lines and a description allow.
              ...small('Description', short ? description : '', {
                width: 820,
                size: 27,
                lines: 2,
              }),
            ],
            { x: 74, align: 'left', bottom: 572 },
          ).layers,
        ],
      }
    },
  },
  {
    id: 'hero',
    name: 'Full bleed',
    draw: ({ asset, ratio, site }) => ({
      backdrop: { kind: 'solid', color: '#ffffff' },
      layers: [
        createImage({
          asset,
          ratio,
          name: site ? 'Website' : 'Screenshot',
          x: width / 2,
          // Lines up with the top, so a site keeps its navigation bar.
          y: Math.max(height, width / ratio) / 2,
          width,
          height: Math.max(height, width / ratio),
          radius: 0,
          shadow: 0,
        }),
      ],
    }),
  },
]

/** Links come with words, an icon and a name. Pictures lead on their own. */
const orders = {
  link: [
    'edge',
    'rise',
    'split',
    'pair',
    'print',
    'tilt',
    'poster',
    'clouds',
    'framed',
    'backlit',
    'hero',
  ],
  picture: [
    'edge',
    'framed',
    'backlit',
    'rise',
    'split',
    'tilt',
    'print',
    'hero',
  ],
  /** Backgrounds made from a tall picture lose what it shows. */
  tall: ['framed', 'edge', 'rise', 'split', 'tilt'],
}

/** Lays one subject out in every way that suits it, best first. */
export async function buildLooks(subject: Subject): Promise<Look[]> {
  await Promise.all([
    loadAssets([
      subject.asset,
      subject.icon,
      subject.page?.asset ?? '',
      subject.card?.asset ?? '',
    ]),
    loadFont({ font: subject.font, weight: 600, italic: false }),
    loadFont({ font: 'geist', weight: 400, italic: false }),
  ])
  const kit = createKit(subject)
  const order = subject.site
    ? orders.link
    : kit.portrait
      ? orders.tall
      : orders.picture
  return order.flatMap((id) => {
    const recipe = recipes.find((item) => item.id === id)
    const drawn = recipe?.draw(kit)
    if (!recipe || !drawn) return []
    const { backdrop, layers } = drawn
    return {
      id,
      name: recipe.name,
      design: createDesign({
        id: `look-${id}`,
        name: recipe.name,
        backdrop: { ...defaultBackdrop, ...backdrop },
        layers,
      }),
    }
  })
}

/** The Open Graph image a site has now, on a canvas of its own shape. */
export function cardLook({ card, site }: Subject): Look | null {
  if (!card) return null
  const size = { width, height: Math.round(width / card.ratio) }
  return {
    id: cardLookId,
    name: 'OG image',
    design: createDesign({
      ...size,
      id: 'look-card',
      name: site,
      backdrop: { ...defaultBackdrop, kind: 'solid', color: '#ffffff' },
      layers: [
        createImage({
          ...card,
          ...size,
          name: 'OG image',
          x: size.width / 2,
          y: size.height / 2,
          radius: 0,
          shadow: 0,
        }),
      ],
    }),
  }
}

/** Every template a website brings: its own image, then the page laid out. */
export async function siteLooks(subject: Subject): Promise<Look[]> {
  const card = cardLook(subject)
  const looks = await buildLooks(subject)
  return card ? [card, ...looks] : looks
}
