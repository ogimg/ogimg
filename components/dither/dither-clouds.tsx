'use client'

import { useTheme } from 'next-themes'
import { useEffect, useRef } from 'react'
import { hexToRgb } from '@/lib/editor/color'
import { cn } from '@/lib/utils'
import { fragmentShader, vertexShader } from './clouds-shader'
import { gap, Wind } from './wind'

/** One printed dot, in CSS pixels. */
const dot = 2
const frameTime = 1000 / 30
/** Twice as often while the pointer moves the clouds. */
const quickFrameTime = 1000 / 60

const uniformNames = [
  'u_size',
  'u_hero',
  'u_time',
  'u_reveal',
  'u_dark',
  'u_ink',
  'u_light',
  'u_fade',
  'u_points',
  'u_gap',
] as const

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

/**
 * The animated hero print. Its parent is the hero, and the canvas may hang
 * below it so the clouds pass behind whatever comes next. It draws one
 * fragment per dot, and stops when it is off screen, hidden, or motion is
 * reduced.
 */
export function DitherClouds({
  ink,
  className,
}: {
  ink: string
  className?: string
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { resolvedTheme } = useTheme()
  const look = useRef({ ink, dark: false })
  const repaint = useRef<() => void>(() => {})

  useEffect(() => {
    look.current = { ink, dark: resolvedTheme === 'dark' }
    repaint.current()
  }, [ink, resolvedTheme])

  useEffect(() => {
    const element = canvas.current
    const host = element?.parentElement
    const gl = element?.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
    })
    if (!element || !host || !gl) return
    const program = createProgram(gl)
    if (!program) return
    // biome-ignore lint/correctness/useHookAtTopLevel: this is a WebGL call.
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    )
    const position = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const [name, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, name, value)
    const at = Object.fromEntries(
      uniformNames.map((name) => [name, gl.getUniformLocation(program, name)]),
    )

    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    const start = performance.now()
    const wind = new Wind()
    const light = { x: 0, y: 0, toX: 0, toY: 0 }
    const tint = hexToRgb(look.current.ink)
    let frame = 0
    let last = 0
    let visible = true
    let heroHeight = host.clientHeight
    /** Length of the fade at the bottom, in hero heights. */
    let fade = 0.6

    /** Hands the wind to the shader, measured in dots. */
    function blow() {
      if (!gl) return
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RG16F,
        wind.columns,
        wind.rows,
        0,
        gl.RG,
        gl.FLOAT,
        wind.offsets.map((offset) => offset / dot),
      )
    }

    function paint(now: number) {
      if (!gl || !wind.columns) return
      const seconds = (now - start) / 1000
      const target = hexToRgb(look.current.ink)
      // Ink and light ease toward their targets instead of jumping.
      const ease = still.matches ? 1 : 0.14
      for (let i = 0; i < 3; i++) tint[i] += (target[i] - tint[i]) * ease
      light.x += (light.toX - light.x) * 0.06
      light.y += (light.toY - light.y) * 0.06
      gl.uniform2f(at.u_size, gl.canvas.width, gl.canvas.height)
      gl.uniform1f(at.u_hero, heroHeight / dot)
      gl.uniform1f(at.u_time, still.matches ? 20 : seconds + 20)
      const opening = still.matches ? 1 : Math.min(1, seconds / 1.8)
      gl.uniform1f(at.u_reveal, 1 - (1 - opening) ** 3)
      // The fade starts where the hero ends its words, whatever the screen.
      gl.uniform1f(at.u_fade, fade)
      gl.uniform1f(at.u_dark, look.current.dark ? 1 : 0)
      gl.uniform3f(at.u_ink, tint[0] / 255, tint[1] / 255, tint[2] / 255)
      gl.uniform2f(at.u_light, light.x, light.y)
      gl.uniform2f(at.u_points, wind.columns, wind.rows)
      gl.uniform1f(at.u_gap, gap / dot)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    function loop(now: number) {
      frame = requestAnimationFrame(loop)
      const passed = now - last
      if (passed < (wind.moving ? quickFrameTime : frameTime) - 2) return
      last = now
      if (wind.moving) {
        const time = Math.min(passed / 1000, 1 / 20)
        for (let i = 0; i < 3; i++) wind.step(time / 3)
        blow()
      }
      paint(now)
    }

    function sync() {
      cancelAnimationFrame(frame)
      frame = 0
      if (still.matches) paint(performance.now())
      else if (visible && !document.hidden) frame = requestAnimationFrame(loop)
    }

    function resize() {
      if (!element || !host || !gl) return
      heroHeight = host.clientHeight
      fade = (element.clientHeight - heroHeight * 0.8) / heroHeight
      element.width = Math.ceil(element.clientWidth / dot)
      element.height = Math.ceil(element.clientHeight / dot)
      gl.viewport(0, 0, element.width, element.height)
      wind.resize(element.clientWidth, element.clientHeight)
      blow()
      paint(performance.now())
    }

    /** Only a mouse hovers. A finger on the sky is on its way to scroll. */
    function onMove(event: PointerEvent) {
      if (event.pointerType === 'touch' || !visible || still.matches) return
      const box = element?.getBoundingClientRect()
      if (!box) return
      const x = event.clientX - box.left
      const y = event.clientY - box.top
      light.toX = ((x - box.width / 2) / heroHeight) * -0.035
      light.toY = ((heroHeight / 2 - y) / heroHeight) * 0.03
      if (y < 0 || y > box.height) wind.leave()
      else wind.point(x, y)
    }
    const onLeave = () => wind.leave()

    repaint.current = () => paint(performance.now())
    const sizes = new ResizeObserver(resize)
    sizes.observe(element)
    const views = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    views.observe(element)
    const page = document.documentElement
    document.addEventListener('pointermove', onMove, { passive: true })
    page.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', sync)
    still.addEventListener('change', sync)
    sync()
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      views.disconnect()
      document.removeEventListener('pointermove', onMove)
      page.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', sync)
      still.removeEventListener('change', sync)
    }
  }, [])

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className={cn('[image-rendering:pixelated]', className)}
    />
  )
}
