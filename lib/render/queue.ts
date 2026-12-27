type Job = () => void

/** Leaves half of a frame for scrolling and motion. */
const budget = 8

const waiting: Job[] = []
let frame: number | undefined

function run() {
  const end = performance.now() + budget
  do waiting.shift()?.()
  while (waiting.length && performance.now() < end)
  frame = waiting.length ? requestAnimationFrame(run) : undefined
}

/**
 * Paints when there is time, a few pictures to a frame. A wall of thumbnails
 * then fills in over some frames where it would have held up a single one.
 */
export function paintSoon(job: Job) {
  waiting.push(job)
  if (frame === undefined) frame = requestAnimationFrame(run)
  return () => {
    const index = waiting.indexOf(job)
    if (index >= 0) waiting.splice(index, 1)
  }
}
