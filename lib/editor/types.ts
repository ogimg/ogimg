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

export type FrameKind =
  | 'none'
  | 'macos'
  | 'safari'
  | 'windows'
  | 'glass'
  | 'card'
  | 'stack'
  | 'fan'
  | 'phone'

export type MarkId =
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

type LayerBase = Box & {
  id: string
  name: string
  opacity: number
  hidden: boolean
  locked: boolean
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
}

export type ShapeLayer = LayerBase & {
  type: 'shape'
  shape: 'rect' | 'ellipse' | 'line' | 'arrow'
  fill: string
  stroke: string
  strokeWidth: number
  radius: number
  dashed: boolean
}

export type DrawLayer = LayerBase & {
  type: 'draw'
  /** Points are normalized to the layer box. */
  points: Point[]
  color: string
  strokeWidth: number
  highlighter: boolean
}

export type MarkLayer = LayerBase & {
  type: 'mark'
  mark: MarkId
  color: string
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
  | StepLayer
  | RedactLayer

export type LayerType = Layer['type']

export type SceneId =
  | 'ring'
  | 'clouds'
  | 'ridge'
  | 'dunes'
  | 'sun'
  | 'flow'
  | 'orb'
  | 'sweep'

export type Gradient = {
  type: 'linear' | 'radial' | 'mesh'
  angle: number
  stops: string[]
}

export type Backdrop = {
  kind: 'none' | 'solid' | 'gradient' | 'scene' | 'image'
  color: string
  gradient: Gradient
  scene: SceneId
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
  pattern: 'none' | 'dots' | 'grid' | 'lines' | 'cross' | 'rails'
  patternColor: string
  patternOpacity: number
  patternSize: number
  light: 'none' | 'window' | 'blinds' | 'leaves' | 'glow'
  lightOpacity: number
  grain: number
  vignette: number
}

export type Design = Size & {
  version: 2
  id: string
  name: string
  backdrop: Backdrop
  /** Painted first to last, so the last layer is on top. */
  layers: Layer[]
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
    Omit<StepLayer, 'type'> &
    Omit<RedactLayer, 'type'>
>
