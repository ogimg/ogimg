import { createSurface, type Surface } from './surface'

const vertex = `
attribute vec4 a_position;
attribute vec2 a_uv;
varying vec2 v_uv;
void main() { gl_Position = a_position; v_uv = a_uv; }`

const fragment = `
precision highp float;
uniform sampler2D u_image;
varying vec2 v_uv;
void main() { gl_FragColor = texture2D(u_image, v_uv); }`

type Stage = {
  canvas: HTMLCanvasElement
  gl: WebGL2RenderingContext
  buffer: WebGLBuffer | null
}

let stage: Stage | null | undefined

function createStage(): Stage | null {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    preserveDrawingBuffer: true,
  })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  // biome-ignore lint/correctness/useHookAtTopLevel: this is a WebGL call.
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  const position = gl.getAttribLocation(program, 'a_position')
  const uv = gl.getAttribLocation(program, 'a_uv')
  gl.enableVertexAttribArray(position)
  gl.enableVertexAttribArray(uv)
  gl.vertexAttribPointer(position, 4, gl.FLOAT, false, 24, 0)
  gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 24, 16)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  )
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic')
  if (anisotropy)
    gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, 8)
  canvas.addEventListener('webglcontextlost', () => {
    stage = undefined
  })
  return { canvas, gl, buffer }
}

/**
 * Turns a flat surface in 3D. The result keeps the source size plus `margin`
 * on every side, so corners that swing toward the viewer are not cut off.
 */
export function tiltSurface(
  source: Surface,
  tiltX: number,
  tiltY: number,
  margin: number,
): Surface {
  if (stage === undefined) stage = createStage()
  if (!stage) return source
  const { canvas, gl } = stage
  const width = source.width + margin * 2
  const height = source.height + margin * 2
  const limit = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE))
  const fit = Math.min(1, limit / Math.max(width, height))
  canvas.width = Math.round(width * fit)
  canvas.height = Math.round(height * fit)
  gl.viewport(0, 0, canvas.width, canvas.height)

  const rx = (tiltX * Math.PI) / 180
  const ry = (tiltY * Math.PI) / 180
  const distance = Math.max(source.width, source.height) * 2.1
  const corners = [
    [-1, -1, 0, 0],
    [1, -1, 1, 0],
    [-1, 1, 0, 1],
    [1, 1, 1, 1],
  ].flatMap(([cx, cy, u, v]) => {
    const x = (cx * source.width) / 2
    const y = (cy * source.height) / 2
    const x1 = x * Math.cos(ry)
    const z1 = -x * Math.sin(ry)
    const y1 = y * Math.cos(rx) - z1 * Math.sin(rx)
    const z2 = y * Math.sin(rx) + z1 * Math.cos(rx)
    // A true w coordinate gives perspective-correct texture sampling.
    const w = 1 - z2 / distance
    return [(x1 * 2) / width, (-y1 * 2) / height, 0, w, u, v]
  })
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(corners), gl.STREAM_DRAW)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.clearColor(0, 0, 0, 0)
  gl.clear(gl.COLOR_BUFFER_BIT)
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

  const output = createSurface(width, height)
  output.ctx.drawImage(canvas, 0, 0, output.canvas.width, output.canvas.height)
  return output.canvas
}
