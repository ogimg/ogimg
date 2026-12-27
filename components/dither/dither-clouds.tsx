'use client'

import { useTheme } from 'next-themes'
import { useEffect, useRef } from 'react'
import { hexToRgb } from '@/lib/editor/color'
import { cn } from '@/lib/utils'
import { fragmentShader, rippleCount, vertexShader } from './clouds-shader'

/** One printed dot, in CSS pixels. */
const dot = 2
const frameTime = 1000 / 30

const uniformNames = [
  'u_size',
  'u_hero',
  'u_time',
  'u_reveal',
  'u_dark',
  'u_ink',
  'u_light',
  'u_ripples',
  'u_fade',
] as const

function createProgram(gl: WebGLRenderingContext) {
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
 * fragment per dot at 30 frames a second, and stops when it is off screen,
 * hidden, or motion is reduced.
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
    const gl = element?.getContext('webgl', {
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
    const at = Object.fromEntries(
      uniformNames.map((name) => [name, gl.getUniformLocation(program, name)]),
    )

    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    const start = performance.now()
    const light = { x: 0, y: 0, toX: 0, toY: 0 }
    const tint = hexToRgb(look.current.ink)
    // Long over, so the page does not open with a ring nobody made.
    const ripples = Array.from({ length: rippleCount }, () => ({
      x: 0,
      y: 0,
      time: -1e5,
    }))
    let pressed = 0
    let frame = 0
    let last = 0
    let visible = true
    let heroHeight = host.clientHeight
    /** Length of the fade at the bottom, in hero heights. */
    let fade = 0.6

    function paint(now: number) {
      if (!gl) return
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
      gl.uniform3fv(
        at.u_ripples,
        ripples.flatMap(({ x, y, time }) => [x, y, (now - time) / 1000]),
      )
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    function loop(now: number) {
      frame = requestAnimationFrame(loop)
      if (now - last < frameTime - 2) return
      last = now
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
      fade = (element.clientHeight - heroHeight * 0.62) / heroHeight
      element.width = Math.ceil(element.clientWidth / dot)
      element.height = Math.ceil(element.clientHeight / dot)
      gl.viewport(0, 0, element.width, element.height)
      paint(performance.now())
    }

    /** Pointer position in the shader's units: hero heights from its center. */
    function locate(event: PointerEvent) {
      const box = host?.getBoundingClientRect()
      if (!box) return { x: 0, y: 0 }
      return {
        x: (event.clientX - box.left - box.width / 2) / box.height,
        y: -(event.clientY - box.top - box.height / 2) / box.height,
      }
    }
    function onMove(event: PointerEvent) {
      const { x, y } = locate(event)
      light.toX = x * -0.035
      light.toY = y * 0.03
    }
    /**
     * Any press on the sky sends a ring, also on the navigation bar above it.
     * A finger answers when it lifts, since touching is also how it scrolls.
     */
    function onPress(event: PointerEvent) {
      const touch = event.pointerType === 'touch'
      if (touch !== (event.type === 'pointerup') || event.button !== 0) return
      const target = event.target as HTMLElement
      if (!host?.contains(target) && !target.closest('header')) return
      if (target.closest('a, button, form')) return
      const spot = locate(event)
      // The bar follows the page down, where there is no sky behind it.
      if (Math.abs(spot.y) > 0.5) return
      ripples[pressed++ % rippleCount] = { ...spot, time: performance.now() }
    }

    repaint.current = () => paint(performance.now())
    const sizes = new ResizeObserver(resize)
    sizes.observe(element)
    const views = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    views.observe(element)
    host.addEventListener('pointermove', onMove)
    document.addEventListener('pointerdown', onPress)
    document.addEventListener('pointerup', onPress)
    document.addEventListener('visibilitychange', sync)
    still.addEventListener('change', sync)
    sync()
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      views.disconnect()
      host.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerdown', onPress)
      document.removeEventListener('pointerup', onPress)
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
