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
import { type Context, createSurface } from './surface'

type Uniforms = Record<string, number[]>
type Program = {
  program: WebGLProgram
  set: (name: string, value: number[]) => void
}
type Painter = {
  gl: WebGL2RenderingContext
  programs: Map<ShaderId, Program>
}

/** Large exports are painted in tiles, because GPUs limit the canvas size. */
const tile = 4096

let painter: Painter | null | undefined

/** One hidden canvas paints every gradient. Null where WebGL is off. */
function getPainter(): Painter | null {
  if (painter && !painter.gl.isContextLost()) return painter
  if (painter === null) return null
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
  })
  painter = gl && { gl, programs: new Map() }
  return painter
}

function getProgram({ gl, programs }: Painter, id: ShaderId) {
  const hit = programs.get(id)
  if (hit) return hit
  const program = gl.createProgram()
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader(id)],
  ] as const) {
    const shader = gl.createShader(kind)
    if (!shader) throw new Error('No shader could be created.')
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(program) ?? 'The shader failed.')

  const setters = new Map<string, (value: number[]) => void>()
  const count: number = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS)
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i)
    if (!info) continue
    const at = gl.getUniformLocation(program, info.name)
    setters.set(info.name.replace('[0]', ''), (value) => {
      if (info.type === gl.INT) gl.uniform1i(at, value[0])
      else if (info.type === gl.FLOAT) gl.uniform1fv(at, value)
      else if (info.type === gl.FLOAT_VEC2) gl.uniform2fv(at, value)
      else if (info.type === gl.FLOAT_VEC3) gl.uniform3fv(at, value)
      else gl.uniform4fv(at, value)
    })
  }
  const made: Program = {
    program,
    set: (name, value) => setters.get(name)?.(value),
  }
  programs.set(id, made)
  return made
}

/** Pads a list to the fixed length a shader array has. */
const filled = (values: number[], length: number) =>
  Array.from({ length }, (_, i) => values[i] ?? 0)

function uniformsOf(gradient: Gradient): Uniforms {
  const read = (key: GradientSetting) =>
    gradientSettings[key].uniform(settingOf(gradient, key))
  const center = centerOf(gradient)
  return {
    u_colors: filled(gradient.stops.flatMap(hexToOklab), 24),
    u_points: filled(
      pointsOf(gradient).flatMap(({ x, y }) => [x, y]),
      16,
    ),
    u_count: [gradient.stops.length],
    u_ground: hexToOklab(groundOf(gradient)),
    u_center: [center.x, center.y],
    u_angle: [((gradient.angle - 90) * Math.PI) / 180],
    u_seed: [gradient.seed ?? 0],
    u_set: filled(gradientStyles[gradient.type].settings.map(read), 4),
    u_glass: [read('glass'), read('ribs'), read('glassAngle')],
    u_pixels: [read('pixels')],
    u_adjust: [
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
  const turn = ((gradient.angle - 90) * Math.PI) / 180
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

/** Runs one shader over the whole artboard. */
function run(
  { gl, ...rest }: Painter,
  id: ShaderId,
  uniforms: Uniforms,
  ctx: Context,
  width: number,
  height: number,
  scale: number,
) {
  const { program, set } = getProgram({ gl, ...rest }, id)
  const w = Math.max(1, Math.round(width * scale))
  const h = Math.max(1, Math.round(height * scale))
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook.
  gl.useProgram(program)
  for (const [name, value] of Object.entries(uniforms)) set(name, value)
  set('u_size', [w, h])
  set('u_scale', [w / width])

  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  for (let top = 0; top < h; top += tile) {
    for (let left = 0; left < w; left += tile) {
      const tw = Math.min(tile, w - left)
      const th = Math.min(tile, h - top)
      if (gl.canvas.width !== tw) gl.canvas.width = tw
      if (gl.canvas.height !== th) gl.canvas.height = th
      gl.viewport(0, 0, tw, th)
      // WebGL counts rows from the bottom.
      set('u_offset', [left, h - top - th])
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      ctx.drawImage(gl.canvas as HTMLCanvasElement, left, top)
    }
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
  const active = getPainter()
  if (!active) return drawSimple(ctx, gradient, width, height)
  const uniforms = uniformsOf(gradient)
  run(active, gradient.type, uniforms, ctx, width, height, scale)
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
  const active = getPainter()
  if (!active)
    return drawSimple(ctx, { ...gradient, type: 'linear' }, width, height)
  const uniforms = {
    ...uniformsOf(gradient),
    u_seed: [seed],
    u_set: [depth / 60, zoom / 100, 0, 0],
  }
  if (isStudio(wallpaper)) {
    const settings = backdrop.studio ?? studio[wallpaper].settings
    return run(
      active,
      'studio',
      {
        ...uniforms,
        boardSize: [width, height],
        shape: [shapes.indexOf(settings.shape)],
        surface: [surfaces.indexOf(settings.surface)],
        phase: [((seed - 10) * Math.PI) / 10],
        widthFactor: [settings.spread / 100],
        yShift: [settings.shift / 100],
        textureScale: [settings.size / 100],
        strength: [settings.strength / 100],
      },
      ctx,
      width,
      height,
      scale,
    )
  }
  run(active, wallpaper, uniforms, ctx, width, height, scale)
}
