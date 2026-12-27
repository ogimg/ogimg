import { type PointerEvent, useEffect, useMemo, useRef } from 'react'

type Turn = { x: number; y: number }

type LeanOptions = {
  /** How it stands when nobody points at it, in degrees. */
  rest: Turn
  /** How far it turns when the pointer is at the edge. */
  reach: Turn
}

/** Follows quickly, and swings past the end a little. */
const stiffness = 130
const damping = 17

const transformOf = ({ x, y }: Turn) =>
  `perspective(1000px) rotateX(${x.toFixed(2)}deg) rotateY(${y.toFixed(2)}deg)`

/**
 * Turns an element toward the pointer in 3D, on a spring. It writes the
 * transform itself: React renders nothing, and the graphics card does the
 * turning. Put `ref` on what turns and `events` on the area that listens.
 */
export function useLean<T extends HTMLElement>({ rest, reach }: LeanOptions) {
  const ref = useRef<T>(null)
  const lean = useMemo(() => {
    const now = { ...rest }
    const speed = { x: 0, y: 0 }
    let goal = rest
    let frame = 0
    let last = 0

    function step(time: number) {
      // Small fixed steps, so it moves the same at 60 and at 120 frames.
      const steps = Math.min(16, Math.max(1, Math.round((time - last) / 2)))
      last = time
      for (let i = 0; i < steps; i++)
        for (const axis of ['x', 'y'] as const) {
          const pull = (goal[axis] - now[axis]) * stiffness
          speed[axis] += (pull - speed[axis] * damping) * 0.002
          now[axis] += speed[axis] * 0.002
        }
      const still = (['x', 'y'] as const).every(
        (axis) =>
          Math.abs(goal[axis] - now[axis]) < 0.01 &&
          Math.abs(speed[axis]) < 0.05,
      )
      if (still) Object.assign(now, goal)
      if (ref.current) ref.current.style.transform = transformOf(now)
      frame = still ? 0 : requestAnimationFrame(step)
    }

    return {
      to(next: Turn) {
        goal = next
        if (frame) return
        last = performance.now()
        frame = requestAnimationFrame(step)
      },
      stop() {
        cancelAnimationFrame(frame)
        frame = 0
      },
    }
  }, [rest])
  useEffect(() => lean.stop, [lean])

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * 2 - 1
    const y = ((event.clientY - box.top) / box.height) * 2 - 1
    lean.to({ x: -y * reach.x, y: x * reach.y })
  }

  return {
    ref,
    style: { transform: transformOf(rest) },
    events: { onPointerMove, onPointerLeave: () => lean.to(rest) },
  }
}
