type Job = () => void

/** Leaves half of a frame for scrolling and motion. */
const budget = 8

const waiting: Job[] = []
let busy = false

function run() {
  const start = performance.now()
  do waiting.shift()?.()
  while (waiting.length && performance.now() < start + budget)
  const spent = performance.now() - start
  busy = waiting.length > 0
  if (!busy) return
  // A heavy picture is followed by a rest as long as it took, so the page
  // can scroll in between.
  if (spent > budget * 2) setTimeout(next, Math.min(spent, 120))
  else next()
}

const next = () => requestAnimationFrame(run)

/**
 * Paints when there is time, a few pictures to a frame. A wall of thumbnails
 * then fills in over some frames where it would have held up a single one.
 */
export function paintSoon(job: Job) {
  waiting.push(job)
  if (!busy) {
    busy = true
    next()
  }
  return () => {
    const index = waiting.indexOf(job)
    if (index >= 0) waiting.splice(index, 1)
  }
}
