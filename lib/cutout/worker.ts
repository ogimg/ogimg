import {
  cutGround,
  isCutOut,
  type Matte,
  type Pixels,
  plainGround,
  sharpened,
  subjectBox,
  subjectColors,
} from './matte'

/** The parts of onnxruntime-web that are used. It is shipped in `public`. */
type Session = {
  inputNames: string[]
  outputNames: string[]
  run: (
    feeds: Record<string, unknown>,
  ) => Promise<Record<string, { data: Float32Array }>>
}
type Runtime = {
  env: { wasm: { numThreads: number; wasmPaths: { wasm: string } } }
  Tensor: new (type: 'float32', data: Float32Array, dims: number[]) => unknown
  InferenceSession: {
    create: (url: string, options: object) => Promise<Session>
  }
}

/** The side of the square picture the model looks at. */
const view = 320
/** The matte is worked out at this size, then follows the full picture. */
const work = 1400

let ready: Promise<{ runtime: Runtime; session: Session }> | undefined

const load = (home: string) => {
  ready ??= (async () => {
    const runtime: Runtime = await import(
      /* turbopackIgnore: true */ /* webpackIgnore: true */ `${home}/ort.min.mjs`
    )
    runtime.env.wasm.numThreads = 1
    runtime.env.wasm.wasmPaths = { wasm: `${home}/ort.wasm` }
    const session = await runtime.InferenceSession.create(
      `${home}/subject.onnx`,
      { executionProviders: ['wasm'], graphOptimizationLevel: 'all' },
    )
    return { runtime, session }
  })()
  // A lost connection must not stop the next try.
  ready.catch(() => {
    ready = undefined
  })
  return ready
}

type Box = { x: number; y: number; width: number; height: number }

/** One part of a picture at another size. */
function scaled(
  picture: ImageBitmap,
  box: Box,
  width: number,
  height: number,
): Pixels {
  const canvas = new OffscreenCanvas(width, height)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('No canvas.')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(
    picture,
    box.x,
    box.y,
    box.width,
    box.height,
    0,
    0,
    width,
    height,
  )
  return ctx.getImageData(0, 0, width, height)
}

/** A point between four neighbors. */
function between(
  values: Matte,
  width: number,
  height: number,
  x: number,
  y: number,
) {
  const cx = Math.min(width - 1, Math.max(0, x))
  const cy = Math.min(height - 1, Math.max(0, y))
  const left = Math.min(width - 2, cx | 0)
  const top = Math.min(height - 2, cy | 0)
  const at = top * width + left
  const fx = cx - left
  const fy = cy - top
  return (
    (values[at] * (1 - fx) + values[at + 1] * fx) * (1 - fy) +
    (values[at + width] * (1 - fx) + values[at + width + 1] * fx) * fy
  )
}

const means = [0.485, 0.456, 0.406]
const spreads = [0.229, 0.224, 0.225]

/** Asks the model which part of a box stands out. */
async function look(picture: ImageBitmap, box: Box, home: string) {
  const { runtime, session } = await load(home)
  const { data } = scaled(picture, box, view, view)
  const size = view * view
  const input = new Float32Array(size * 3)
  for (let i = 0; i < size; i++)
    for (let c = 0; c < 3; c++)
      input[c * size + i] = (data[i * 4 + c] / 255 - means[c]) / spreads[c]
  const result = await session.run({
    [session.inputNames[0]]: new runtime.Tensor('float32', input, [
      1,
      3,
      view,
      view,
    ]),
  })
  const seen = result[session.outputNames[0]].data
  let low = Infinity
  let high = -Infinity
  for (const value of seen) {
    low = Math.min(low, value)
    high = Math.max(high, value)
  }
  return Float32Array.from(seen, (v) => (v - low) / (high - low + 1e-6))
}

async function cutSubject(picture: ImageBitmap, home: string) {
  const whole = { x: 0, y: 0, width: picture.width, height: picture.height }
  const fit = Math.min(1, work / Math.max(picture.width, picture.height))
  const width = Math.max(2, Math.round(picture.width * fit))
  const height = Math.max(2, Math.round(picture.height * fit))

  const first = await look(picture, whole, home)
  const found = subjectBox(first, view, view)
  if (!found) throw new Error('empty')
  // A second look from closer by, when the subject is only a part of it.
  const close = found.width * found.height < view * view * 0.72
  const box = close
    ? {
        x: (found.x / view) * picture.width,
        y: (found.y / view) * picture.height,
        width: (found.width / view) * picture.width,
        height: (found.height / view) * picture.height,
      }
    : whole
  const seen = close ? await look(picture, box, home) : first

  const matte = new Float32Array(width * height)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const u = ((x + 0.5) / fit - box.x) / box.width
      const v = ((y + 0.5) / fit - box.y) / box.height
      if (u < 0 || v < 0 || u > 1 || v > 1) continue
      matte[y * width + x] = between(
        seen,
        view,
        view,
        u * view - 0.5,
        v * view - 0.5,
      )
    }
  const small = scaled(picture, whole, width, height)
  // The model sees pixels this large, so its edge can be off by about one.
  const blur = Math.max(box.width, box.height) * (fit / view)
  const fine = sharpened(matte, small, Math.max(2, Math.round(blur * 1.6)))
  const colors = subjectColors(small, fine, Math.max(3, Math.round(blur * 2)))

  const full = scaled(picture, whole, picture.width, picture.height)
  const { data } = full
  for (let y = 0; y < picture.height; y++)
    for (let x = 0; x < picture.width; x++) {
      const at = (y * picture.width + x) * 4
      const sx = (x + 0.5) * fit - 0.5
      const sy = (y + 0.5) * fit - 0.5
      const share = between(fine, width, height, sx, sy)
      if (share > 0.004 && share < 0.985) {
        const own = 1 - share
        for (let c = 0; c < 3; c++)
          data[at + c] =
            data[at + c] * (1 - own) +
            between(colors[c], width, height, sx, sy) * own
      }
      data[at + 3] = Math.round(data[at + 3] * (share < 0.02 ? 0 : share))
    }
  return full
}

async function cut(picture: ImageBitmap, home: string) {
  const whole = { x: 0, y: 0, width: picture.width, height: picture.height }
  const pixels = scaled(picture, whole, picture.width, picture.height)
  if (isCutOut(pixels)) throw new Error('clear')
  const ground = plainGround(pixels)
  const result = ground
    ? cutGround(pixels, ground)
    : await cutSubject(picture, home)
  const canvas = new OffscreenCanvas(result.width, result.height)
  canvas
    .getContext('2d')
    ?.putImageData(
      new ImageData(
        result.data as Uint8ClampedArray<ArrayBuffer>,
        result.width,
        result.height,
      ),
      0,
      0,
    )
  return canvas.convertToBlob({ type: 'image/webp', quality: 1 })
}

self.onmessage = async ({
  data: { id, picture, home },
}: MessageEvent<{ id: number; picture: ImageBitmap; home: string }>) => {
  try {
    self.postMessage({ id, blob: await cut(picture, home) })
  } catch (error) {
    self.postMessage({
      id,
      error: error instanceof Error ? error.message : 'failed',
    })
  } finally {
    picture.close()
  }
}
