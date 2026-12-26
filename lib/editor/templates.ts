import type { Background, Design, Template } from './types'

export const backgrounds = {
  alpine: ['Alpine', '#244df3', '#fdfcf8'],
  prism: ['Prism', '#ff641c', '#fff9f3'],
  orbit: ['Orbit', '#f8faff', '#101014'],
  mist: ['Mist', '#879cff', '#fafbff'],
  dither: ['Dither', '#2754f5', '#faf8f4'],
  grid: ['Grid', '#374151', '#ffffff'],
  gradient: ['Gradient', '#ff727e', '#fff1d9'],
  solid: ['Solid', '#ffffff', '#eef1f8'],
  image: ['Photo', '#000000', '#ffffff'],
} satisfies Record<Background, [string, string, string]>

export const palettes = [
  '#244df3',
  '#8b5cf6',
  '#ef538d',
  '#ff641c',
  '#12a47b',
  '#222327',
]

export const sizes = [
  { name: 'Open Graph', width: 1200, height: 630 },
  { name: 'X banner', width: 1500, height: 500 },
  { name: 'LinkedIn', width: 1200, height: 627 },
  { name: 'Widescreen', width: 1280, height: 720 },
  { name: 'Square', width: 1080, height: 1080 },
  { name: 'Portrait', width: 1080, height: 1350 },
]

export function backgroundPreset(background: Background) {
  const [, accent, paper] = backgrounds[background]
  return { background, accent, paper, texture: 100 }
}

export function tintDesign(design: Design, accent: string): Design {
  if (design.background === 'solid') {
    return { ...design, paper: accent, color: readableInk(accent) }
  }
  return { ...design, accent }
}

export function readableInk(hex: string) {
  const [red, green, blue] = [1, 3, 5].map(
    (i) => (Number.parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2,
  )
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue > 0.18
    ? '#101116'
    : '#ffffff'
}

const defaults: Design = {
  ...backgroundPreset('alpine'),
  templateId: '',
  title: 'Altitude',
  subtitle: 'A new perspective on design.',
  footer: '',
  font: 'sans',
  size: 86,
  weight: 600,
  subtitleSize: 32,
  textWidth: 86,
  color: '#101116',
  mark: 'peak',
  logo: '',
  markSize: 82,
  x: 7,
  y: 29,
  align: 'left',
  wallpaper: '',
  screenshot: '',
  screenshotRatio: 1,
  beforeScreenshot: null,
  frame: 'browser',
  radius: 22,
  shadow: 42,
  imageSize: 70,
  imageX: 50,
  imageY: 50,
  tilt: 0,
  width: 1200,
  height: 630,
}

function template(
  id: string,
  name: string,
  background: Background,
  options: Partial<Design>,
): Template {
  return {
    id,
    name,
    design: {
      ...defaults,
      ...backgroundPreset(background),
      ...options,
      templateId: id,
    },
  }
}

export const templates = [
  template('altitude', 'Altitude', 'alpine', {}),
  template('orbit', 'Orbit', 'orbit', {
    title: 'Orbit',
    subtitle: 'Infrastructure for scale.',
    color: '#ffffff',
    mark: 'rings',
    size: 90,
    y: 50,
    font: 'display',
  }),
  template('folio', 'Folio', 'dither', {
    title: 'Alex Morgan',
    subtitle: 'Independent design engineer',
    y: 79,
    mark: 'bloom',
    size: 66,
    weight: 500,
    markSize: 68,
  }),
  template('journal', 'Journal', 'mist', {
    title: 'The quieter web',
    subtitle: 'An essay by June Chen',
    mark: 'none',
    x: 50,
    y: 48,
    align: 'center',
    font: 'serif',
    weight: 400,
    size: 126,
    accent: '#a399ff',
  }),
  template('studio', 'Studio', 'grid', {
    title: 'Studio North',
    subtitle: 'Art direction & development',
    align: 'center',
    mark: 'stack',
    font: 'display',
    size: 72,
    x: 50,
    y: 50,
  }),
  template('signal', 'Signal', 'dither', {
    title: 'Signal v2.0',
    subtitle: 'Release notes',
    footer: 'signal.dev',
    font: 'mono',
    size: 78,
    weight: 500,
    color: '#c5fb97',
    paper: '#102119',
    accent: '#b0fa80',
    mark: 'none',
    y: 65,
  }),
  template('index', 'Index', 'solid', {
    title: 'Index®',
    subtitle: 'Selected works, 2024–26',
    mark: 'none',
    paper: '#fa4e2e',
    color: '#261c17',
    weight: 700,
    size: 158,
    y: 48,
    footer: 'Creative portfolio',
  }),
  template('tide', 'Tide', 'mist', {
    title: 'Tide',
    subtitle: 'Make time for deep work.',
    mark: 'rings',
    align: 'center',
    x: 50,
    y: 50,
    size: 98,
    accent: '#41d5be',
  }),
  template('forma', 'Forma', 'prism', {
    title: 'Forma',
    subtitle: 'A toolkit for creatives.',
    mark: 'bloom',
    y: 47,
    x: 10,
    size: 94,
    markSize: 90,
  }),
]
