import type { Area, Scheme } from '../capture/types'
import type { GalleryId } from './gallery'
import type { LayoutId, LayoutSettings } from './print-layouts'
import type { StudioId, StudioSettings } from './studio'

export type Point = { x: number; y: number }
export type Size = { width: number; height: number }

/** A box is positioned by its center, which keeps rotation math simple. */
export type Box = Point & Size & { rotation: number }

export type FontId =
  | 'geist'
  | 'host'
  | 'inter'
  | 'grotesk'
  | 'bricolage'
  | 'outfit'
  | 'unbounded'
  | 'archivo'
  | 'bebas'
  | 'instrument'
  | 'newsreader'
  | 'playfair'
  | 'dm-serif'
  | 'mono'
  | 'jetbrains'
  | 'departure'
  | 'doto'
  | 'caveat'
  | 'dai-viet'
  | 'manrope'
  | 'figtree'
  | 'dm-sans'
  | 'sora'
  | 'jakarta'
  | 'instrument-sans'
  | 'schibsted'
  | 'fraunces'
  | 'lora'
  | 'garamond'
  | 'young-serif'
  | 'gloock'
  | 'space-mono'
  | 'plex-mono'
  | 'syne'
  | 'anton'
  | 'bagel'
  | 'silkscreen'
  | 'shantell'
  | 'gochi'
  | 'pasture'
  | 'pasture-stitch'
  | 'geist-pixel'
  | 'geist-dots'
  | 'mynerve'

export type EffectKind = 'none' | 'dither' | 'diffuse' | 'halftone' | 'ascii'

export type Effect = {
  kind: EffectKind
  /** Size of one printed cell, in canvas pixels. */
  cell: number
  ink: string
  /** An empty string leaves the paper transparent. */
  paper: string
  /** Print with the picture's own colors instead of a single ink. */
  color: boolean
}

export type FrameKind = 'none' | 'glass' | 'card' | 'stack' | 'fan'

export type MarkId =
  | 'ogimg'
  | 'ring'
  | 'peak'
  | 'bloom'
  | 'orbit'
  | 'layers'
  | 'star'
  | 'spark'
  | 'bolt'
  | 'heart'
  | 'check'
  | 'cursor'
  | 'play'
  | 'command'
  | 'code'
  | 'terminal'
  | 'github'
  | 'globe'
  | 'arrow'
  | 'quote'
  | 'tick'
  | 'plus'
  | 'bell'
  | 'chat'
  | 'copy'
  | 'search'
  | 'user'
  | 'clover'
  | 'arch'
  | 'moon'
  | 'drop'
  | 'steps'
  | 'pinwheel'
  | 'hourglass'
  | 'branch'
  | 'pull'
  | 'merge'
  | 'fork'
  | 'issue'

/** Liquid glass. Every value is 0–100. */
export type Glass = {
  /** How wide the rounded edge is. At 100 the whole thing is a lens. */
  edge: number
  /** How strongly that edge bends what is behind it. */
  bend: number
  frost: number
  /** How much of the layer's own color is in the glass. */
  tint: number
}

type LayerBase = Box & {
  id: string
  name: string
  opacity: number
  hidden: boolean
  locked: boolean
  /** Shapes, icons and words can be made of glass instead of their color. */
  glass?: Glass
  /** Layers of one group are picked and moved together. */
  group?: { id: string; name: string }
}

export type TextLayer = LayerBase & {
  type: 'text'
  text: string
  font: FontId
  weight: number
  italic: boolean
  size: number
  lineHeight: number
  /** Letter spacing in em. */
  tracking: number
  align: 'left' | 'center' | 'right'
  color: string
  /** `hug` follows the text. `wrap` keeps the width and breaks lines. */
  sizing: 'hug' | 'wrap'
  /** Pill behind the text. An empty string means none. */
  fill: string
}

export type ImageLayer = LayerBase & {
  type: 'image'
  asset: string
  /** Natural width divided by natural height. */
  ratio: number
  frame: FrameKind
  frameTheme: 'light' | 'dark'
  /** Width of the glass or card border, in canvas pixels. */
  edge: number
  /** How solid the glass border is, 0–100. */
  edgeOpacity: number
  radius: number
  shadow: number
  border: number
  borderColor: string
  tiltX: number
  tiltY: number
  flip: boolean
  brightness: number
  contrast: number
  saturation: number
  blur: number
  effect: Effect
  /** What it was before its background was removed, to go back to. */
  cutFrom?: { asset: string; frame: FrameKind; radius: number }
  /** A brand logo: small and plain, and swapped as one. */
  logo?: boolean
  /** Paints a logo in one color. */
  ink?: string
}

export type ShapeLayer = LayerBase & {
  type: 'shape'
  shape: 'rect' | 'ellipse' | 'line' | 'arrow'
  fill: string
  stroke: string
  strokeWidth: number
  radius: number
  dashed: boolean
  /** How far a filled shape stands off the backdrop, 0–100. */
  shadow?: number
}

export type DrawLayer = LayerBase & {
  type: 'draw'
  /** Points are normalized to the layer box. */
  points: Point[]
  color: string
  strokeWidth: number
  highlighter: boolean
  /** Colors the space from the line down to the bottom of its box. */
  area?: string
}

export type MarkLayer = LayerBase & {
  type: 'mark'
  mark: MarkId
  /** Lines to draw instead of the mark, for an icon from Lucide. */
  paths?: string[]
  color: string
}

/** Drawn by hand. See lib/editor/scribbles.ts. */
export type ScribbleId =
  | 'swoop'
  | 'hook'
  | 'loop'
  | 'sway'
  | 'straight'
  | 'bend'
  | 'turn'
  | 'coil'
  | 'bolt'
  | 'both'
  | 'circle'
  | 'underline'
  | 'double'
  | 'wave'
  | 'box'
  | 'cross'
  | 'tick'
  | 'burst'
  | 'star'
  | 'heart'

export type ScribbleLayer = LayerBase & {
  type: 'scribble'
  scribble: ScribbleId
  color: string
  strokeWidth: number
  /** Mirrors it from left to right. */
  flip: boolean
}

export type StepLayer = LayerBase & {
  type: 'step'
  value: number
  color: string
}

export type RedactLayer = LayerBase & {
  type: 'redact'
  mode: 'pixelate' | 'blur'
  amount: number
  radius: number
}

export type Layer =
  | TextLayer
  | ImageLayer
  | ShapeLayer
  | DrawLayer
  | MarkLayer
  | ScribbleLayer
  | StepLayer
  | RedactLayer

export type LayerType = Layer['type']

/** Computed point by point, so it can be printed at any dot size. */
export type FieldId =
  | 'ring'
  | 'clouds'
  | 'ridge'
  | 'dunes'
  | 'sun'
  | 'flow'
  | 'orb'
  | 'sweep'
  | 'folds'

/** Drawn with hairlines only. See lib/render/lines.ts. */
export type LineArtId =
  | 'comet'
  | 'ribbon'
  | 'contour'
  | 'echo'
  | 'globe'
  | 'dial'
  | 'terrain'
  | 'rosette'
  | 'shell'
  | 'tiles'
  | 'blocks'
  | 'arches'

/** Light, dots and squares in one ink. See lib/render/soft.ts. */
export type SoftArtId = 'petals' | 'beads' | 'mosaic' | 'tubes'

/** Painted on a board of a fixed size, then scaled to the canvas. */
export type ArtworkId =
  | 'alpine'
  | 'orbit'
  | 'mist'
  | 'prism'
  | 'wave'
  | 'blueprint'
  | SoftArtId
  | LineArtId

export type SceneId = FieldId | ArtworkId | LayoutId

/** Lit surfaces, each one a small shader. See lib/render/wallpaper-shader.ts. */
export type LitId =
  | 'drape'
  | 'aurora'
  | 'horizon'
  | 'eclipse'
  | 'liquid'
  | 'dunes'
  | 'bloom'
  | 'shafts'
  | 'smoke'
  | 'panes'
  | 'haze'
  | 'slats'
  | 'contours'
  | 'orb'

/** Made by hand from paper, thread and ink. See lib/render/craft. */
export type CraftId =
  | 'organ'
  | 'paper'
  | 'ribbon'
  | 'beads'
  | 'pleats'
  | 'stage'
  | 'overprint'
  | 'quarry'
  | 'weave'
  | 'mosaic'
  | 'arches'
  | 'scales'

export type WallpaperId = LitId | CraftId | StudioId

export type Wallpaper = {
  name: string
  seed: number
  /** The colors it comes in, darkest or quietest first. */
  colorways: string[][]
}

export type PatternId =
  | 'none'
  | 'dots'
  | 'grid'
  | 'drafting'
  | 'lines'
  | 'cross'
  | 'rails'
  | 'rings'
  | 'rays'
  | 'waves'
  | 'checks'
  | 'bricks'
  | 'hex'
  | 'dashed'
  | 'diamonds'
  | 'nodes'
  | 'squares'

export type PatternFade = {
  enabled: boolean
  /** Point of strongest ink in fractions of the canvas. */
  x: number
  y: number
  spread: number
  invert: boolean
}

export type LightId =
  | 'none'
  | 'window'
  | 'blinds'
  | 'leaves'
  | 'glow'
  | 'arch'
  | 'beam'
  | 'water'

export type GradientType =
  | 'mesh'
  | 'fluid'
  | 'silk'
  | 'orbs'
  | 'cloud'
  | 'linear'
  | 'radial'
  | 'conic'

export type GradientSetting =
  | 'sharpness'
  | 'warp'
  | 'ripple'
  | 'swirl'
  | 'scale'
  | 'fold'
  | 'detail'
  | 'contrast'
  | 'frequency'
  | 'height'
  | 'bands'
  | 'size'
  | 'softness'
  | 'variety'
  | 'radius'
  | 'twist'
  | 'glass'
  | 'ribs'
  | 'glassAngle'
  | 'pixels'
  | 'brightness'
  | 'tone'
  | 'saturation'
  | 'hue'

/** Lists that belong to a color share its position in `stops`. */
export type Gradient = {
  type: GradientType
  angle: number
  /** Two to eight colors. */
  stops: string[]
  /** Where each color sits, 0–1 from the top left. Follows `angle` if unset. */
  points?: Point[]
  /** Colors that shuffling leaves alone. */
  locks?: boolean[]
  /** The middle of a radial, conic or cloud gradient, 0–1 from the top left. */
  center?: Point
  /** The color between the shapes of an orbs gradient. */
  ground?: string
  /** Picks one of many versions of the same settings. */
  seed?: number
  /** Only what differs from the defaults in `lib/editor/gradient.ts`. */
  tune?: Partial<Record<GradientSetting, number>>
}

export type Backdrop = {
  kind: 'none' | 'solid' | 'gradient' | 'wallpaper' | 'scene' | 'image'
  color: string
  /** A wallpaper is made in the same colors as the gradient. */
  gradient: Gradient
  wallpaper: WallpaperId | GalleryId
  studio?: StudioSettings
  /** How strong the light on a wallpaper is, 0–100. */
  depth: number
  scene: SceneId
  /** Overrides for the ruled layouts in Print. */
  layout?: Partial<LayoutSettings>
  /** Overall density of the printed scene, 0–100. */
  density: number
  zoom: number
  seed: number
  asset: string
  /** Which side stays clear, so text has room to breathe. */
  clear: 'none' | 'left' | 'right' | 'top' | 'bottom'
  blur: number
  /** Print settings for scenes, and an optional effect for photos. */
  effect: Effect
  /** The same for a wallpaper. Without it, the wallpaper is shown as painted. */
  print?: Effect
  pattern: PatternId
  patternColor: string
  patternOpacity: number
  patternSize: number
  patternFade?: PatternFade
  light: LightId
  lightOpacity: number
  grain: number
  vignette: number
}

export type Picture = { asset: string; ratio: number }

/**
 * What a design is about: one picture, the words that go with it and the
 * colors they came in. Looks are built from this, so a link or an upload can
 * be laid out many ways without asking for anything twice.
 */
export type Subject = Picture & {
  /** The top of the site. Empty for an upload. */
  page: Picture | null
  /** The site's own Open Graph image, when it has one. */
  card: Picture | null
  title: string
  description: string
  /** Where it came from, such as "stripe.com". Empty for an upload. */
  site: string
  /** The site's icon as an asset id, or empty. */
  icon: string
  font: FontId
  paper: string
  ink: string
  /** The site's button color. Empty when it only uses neutrals. */
  accent: string
  /** The look on the canvas right now. */
  look: string
  source?: {
    url: string
    scheme: Scheme
    /** The part of the page in the picture. Without it, the top. */
    area?: Area
  }
}

export type Design = Size & {
  version: 2
  id: string
  name: string
  backdrop: Backdrop
  /** Painted first to last, so the last layer is on top. */
  layers: Layer[]
  subject?: Subject
}

export type Tool =
  | 'select'
  | 'hand'
  | 'text'
  | 'rect'
  | 'ellipse'
  | 'line'
  | 'arrow'
  | 'pen'
  | 'highlighter'
  | 'step'
  | 'redact'

/** Distributes Partial over the layer union. */
export type LayerPatch = Partial<
  Omit<TextLayer, 'type'> &
    Omit<ImageLayer, 'type'> &
    Omit<ShapeLayer, 'type'> &
    Omit<DrawLayer, 'type'> &
    Omit<MarkLayer, 'type'> &
    Omit<ScribbleLayer, 'type'> &
    Omit<StepLayer, 'type'> &
    Omit<RedactLayer, 'type'>
>
