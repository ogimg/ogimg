import { hexToRgb } from '../editor/color'
import { isGallery } from '../editor/gallery'
import {
  centerOf,
  gradientSettings,
  gradientStyles,
  groundOf,
  pointsOf,
  settingOf,
} from '../editor/gradient'
import { hexToOklab } from '../editor/oklab'
import { isStudio, shapes, studio, surfaces } from '../editor/studio'
import type { Backdrop, Gradient, GradientSetting } from '../editor/types'
import { drawCraft, isCraft } from './craft'
import { fragmentShader, type ShaderId, vertexShader } from './gradient-shader'
import { colorStrip, stripLength } from './strip'
import { type Context, createSurface } from './surface'

/** What a shader reads, by name. Lists are as long as they are in the shader. */
type Values = Record<string, number[]>

/** How many numbers each one takes at a time. Anything else takes one. */
const widths: Record<string, 2 | 3 | 4> = {
  u_tile: 4,
  u_board: 2,
  u_aspect: 2,
  u_colors: 3,
  u_spots: 2,
  u_ground: 3,
  u_center: 2,
  u_knobs: 4,
  u_ribs: 3,
  u_grade: 4,
}
const wholeNumbers = new Set(['u_count', 'shape', 'surface'])

type Engine = {
  gl: WebGL2RenderingContext
  use: (id: ShaderId, stops: string[]) => (values: Values) => void
}

/** Large exports are painted in tiles, because GPUs limit the canvas size. */
const largestTile = 4096

function buildProgram(gl: WebGL2RenderingContext, id: ShaderId) {
  const program = gl.createProgram()
  const add = (kind: number, source: string) => {
    const shader = gl.createShader(kind)
    if (!shader) throw new Error('No shader could be created.')
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    return shader
  }
  const parts = [
    add(gl.VERTEX_SHADER, vertexShader),
    add(gl.FRAGMENT_SHADER, fragmentShader(id)),
  ]
  gl.linkProgram(program)
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program
  const reasons = parts.map((part) => gl.getShaderInfoLog(part))
  throw new Error(reasons.filter(Boolean).join('\n') || 'The shader failed.')
}

/** The colors as a picture with two rows, which shaders read like a strip. */
function createStrip(gl: WebGL2RenderingContext) {
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const [name, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, name, value)
  let shown = ''
  return (stops: string[]) => {
    const key = stops.join()
    if (key === shown) return
    shown = key
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA16F,
      stripLength,
      2,
      0,
      gl.RGBA,
      gl.FLOAT,
      colorStrip(stops),
    )
  }
}

/** Builds a shader, and answers with the way to hand it its values. */
function prepare(gl: WebGL2RenderingContext, id: ShaderId) {
  const program = buildProgram(gl, id)
  const places = new Map<string, WebGLUniformLocation | null>()
  const placeOf = (name: string) => {
    if (!places.has(name))
      places.set(name, gl.getUniformLocation(program, name))
    return places.get(name) ?? null
  }
  return (values: Values) => {
    gl.useProgram(program)
    for (const [name, value] of Object.entries(values)) {
      const place = placeOf(name)
      if (wholeNumbers.has(name)) gl.uniform1i(place, value[0])
      else if (widths[name] === 2) gl.uniform2fv(place, value)
      else if (widths[name] === 3) gl.uniform3fv(place, value)
      else if (widths[name] === 4) gl.uniform4fv(place, value)
      else gl.uniform1f(place, value[0])
    }
  }
}

function createEngine(): Engine | null {
  const gl = document
    .createElement('canvas')
    .getContext('webgl2', { alpha: false, antialias: false, depth: false })
  if (!gl) return null
  const showColors = createStrip(gl)
  const ready = new Map<ShaderId, (values: Values) => void>()
  return {
    gl,
    use(id, stops) {
      const give = ready.get(id) ?? prepare(gl, id)
      ready.set(id, give)
      showColors(stops)
      return give
    },
  }
}

let engine: Engine | null | undefined

/** One hidden canvas paints every gradient. Null where WebGL is off. */
function getEngine() {
  if (engine === undefined || engine?.gl.isContextLost())
    engine = createEngine()
  return engine
}

const angleOf = ({ angle }: Gradient) => ((angle - 90) * Math.PI) / 180

function valuesOf(gradient: Gradient): Values {
  const read = (key: GradientSetting) =>
    gradientSettings[key].uniform(settingOf(gradient, key))
  const center = centerOf(gradient)
  const knobs = gradientStyles[gradient.type].settings.map(read)
  return {
    u_colors: gradient.stops.flatMap(hexToOklab),
    u_spots: pointsOf(gradient).flatMap(({ x, y }) => [x, y]),
    u_count: [gradient.stops.length],
    u_ground: hexToOklab(groundOf(gradient)),
    u_center: [center.x, center.y],
    u_angle: [angleOf(gradient)],
    u_seed: [gradient.seed ?? 0],
    u_knobs: [0, 1, 2, 3].map((i) => knobs[i] ?? 0),
    u_ribs: [read('glass'), read('ribs'), read('glassAngle')],
    u_cell: [read('pixels')],
    u_grade: [
      read('brightness'),
      read('tone'),
      read('saturation'),
      read('hue'),
    ],
  }
}

/** Where WebGL is off, the colors and their places still come through. */
function drawSimple(
  ctx: Context,
  gradient: Gradient,
  width: number,
  height: number,
) {
  const cols = 72
  const rows = Math.max(8, Math.round((cols * height) / width))
  const { canvas, ctx: small } = createSurface(cols, rows)
  const image = small.createImageData(cols, rows)
  // Blending squared values keeps the midpoints bright, not muddy.
  const colors = gradient.stops.map((stop) => hexToRgb(stop).map((c) => c * c))
  const spread = gradientStyles[gradient.type].moves === 'colors'
  const points = pointsOf(gradient)
  const center = centerOf(gradient)
  const turn = angleOf(gradient)
  const last = colors.length - 1
  for (let i = 0; i < cols * rows; i++) {
    const x = (i % cols) / (cols - 1)
    const y = Math.floor(i / cols) / (rows - 1)
    const along =
      gradient.type === 'radial'
        ? Math.hypot(x - center.x, y - center.y) / 0.9
        : 0.5 + ((x - 0.5) * Math.cos(turn) + (y - 0.5) * Math.sin(turn)) * 0.8
    const total = [0, 0, 0]
    let weight = 0
    colors.forEach((color, at) => {
      const pull = spread
        ? 1 / ((x - points[at].x) ** 2 + (y - points[at].y) ** 2 + 0.018) ** 1.7
        : Math.max(0, 1 - Math.abs(Math.min(1, Math.max(0, along)) * last - at))
      weight += pull
      for (let c = 0; c < 3; c++) total[c] += color[c] * pull
    })
    for (let c = 0; c < 3; c++)
      image.data[i * 4 + c] = Math.sqrt(total[c] / weight)
    image.data[i * 4 + 3] = 255
  }
  small.putImageData(image, 0, 0)
  ctx.imageSmoothingQuality = 'high'
  // Overscan hides the clamped edge pixels of the small raster.
  ctx.drawImage(canvas, 1, 1, cols - 2, rows - 2, 0, 0, width, height)
}

/** The starts and sizes of the tiles along one side. */
const tilesAlong = (length: number) =>
  Array.from({ length: Math.ceil(length / largestTile) }, (_, i) => ({
    from: i * largestTile,
    size: Math.min(largestTile, length - i * largestTile),
  }))

type Board = { ctx: Context; width: number; height: number; scale: number }

/** Paints the whole artboard with one shader. */
function paint(
  { gl, use }: Engine,
  id: ShaderId,
  stops: string[],
  values: Values,
  { ctx, width, height, scale }: Board,
) {
  const columns = tilesAlong(Math.max(1, Math.round(width * scale)))
  const rows = tilesAlong(Math.max(1, Math.round(height * scale)))
  const short = Math.min(width, height)
  const give = use(id, stops)
  give({
    ...values,
    u_board: [width, height],
    u_aspect: [width / short, height / short],
    u_zoom: [scale],
  })
  ctx.save()
  ctx.resetTransform()
  for (const row of rows)
    for (const column of columns) {
      const sheet = gl.canvas as HTMLCanvasElement
      // Setting a size clears the canvas, even when it is the same one.
      if (sheet.width !== column.size) sheet.width = column.size
      if (sheet.height !== row.size) sheet.height = row.size
      gl.viewport(0, 0, column.size, row.size)
      const inBoard = [column.from, row.from, column.size, row.size]
      give({ u_tile: inBoard.map((length) => length / scale) })
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      ctx.drawImage(sheet, column.from, row.from)
    }
  ctx.restore()
}

/** `scale` is the number of device pixels in one artboard pixel. */
export function drawGradient(
  ctx: Context,
  gradient: Gradient,
  width: number,
  height: number,
  scale: number,
) {
  const active = getEngine()
  if (!active) return drawSimple(ctx, gradient, width, height)
  const board = { ctx, width, height, scale }
  paint(active, gradient.type, gradient.stops, valuesOf(gradient), board)
}

/** A wallpaper takes its colors and its finish from the gradient. */
export function drawWallpaper(
  ctx: Context,
  backdrop: Backdrop,
  width: number,
  height: number,
  scale: number,
) {
  const { wallpaper, gradient, seed, depth, zoom } = backdrop
  if (isGallery(wallpaper)) return
  if (isCraft(wallpaper))
    return drawCraft(ctx, wallpaper, backdrop, width, height)
  const active = getEngine()
  if (!active)
    return drawSimple(ctx, { ...gradient, type: 'linear' }, width, height)
  const board = { ctx, width, height, scale }
  const values = {
    ...valuesOf(gradient),
    u_seed: [seed],
    u_knobs: [depth / 60, zoom / 100, 0, 0],
  }
  if (!isStudio(wallpaper))
    return paint(active, wallpaper, gradient.stops, values, board)
  const settings = backdrop.studio ?? studio[wallpaper].settings
  const studioValues = {
    ...values,
    shape: [shapes.indexOf(settings.shape)],
    surface: [surfaces.indexOf(settings.surface)],
    phase: [((seed - 10) * Math.PI) / 10],
    widthFactor: [settings.spread / 100],
    yShift: [settings.shift / 100],
    textureScale: [settings.size / 100],
    strength: [settings.strength / 100],
  }
  paint(active, 'studio', gradient.stops, studioValues, board)
}
