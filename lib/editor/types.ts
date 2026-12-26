export type Background =
  | 'alpine'
  | 'prism'
  | 'orbit'
  | 'mist'
  | 'dither'
  | 'grid'
  | 'gradient'
  | 'solid'
  | 'image'

export type Mark = 'peak' | 'bloom' | 'rings' | 'stack' | 'none' | 'custom'

export type TextLayout = {
  size: number
  subtitleSize: number
  textWidth: number
  align: 'left' | 'center' | 'right'
  x: number
  y: number
  markSize: number
}

export type Design = TextLayout & {
  templateId: string
  title: string
  subtitle: string
  footer: string
  font: 'sans' | 'serif' | 'mono' | 'display'
  weight: number
  color: string
  mark: Mark
  logo: string
  background: Background
  accent: string
  paper: string
  texture: number
  wallpaper: string
  screenshot: string
  screenshotRatio: number
  beforeScreenshot: TextLayout | null
  frame: 'browser' | 'plain' | 'dark'
  radius: number
  shadow: number
  imageSize: number
  imageX: number
  imageY: number
  tilt: number
  width: number
  height: number
}

export type Template = { id: string; name: string; design: Design }
