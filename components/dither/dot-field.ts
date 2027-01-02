/** Distance between two springs of the sheet, in CSS pixels. */
export const gap = 16
/** How far around the pointer the dots feel it, in CSS pixels. */
const reach = 120
/** How far a resting pointer moves them, and how much a moving one adds. */
const nudge = 19
const drag = 20
/** The pull back home, and how much neighbors share. It is damped enough to
 * glide home without swinging past it, which would send out rings.
 */
const stiffness = 74
const damping = 19
const sharing = 70

/**
 * An elastic sheet under the print. The pointer leans on it, every dot rides
 * along with the part below it, and the sheet swings back by itself.
 */
export class DotField {
  columns = 0
  rows = 0
  /** How far each spring is from home: x and y in turn, in CSS pixels. */
  offsets = new Float32Array(0)
  moving = false
  speeds = new Float32Array(0)
  hand = { x: 0, y: 0, toX: 0, toY: 0, speedX: 0, speedY: 0, press: 0 }
  private over = false

  resize(width: number, height: number) {
    this.columns = Math.ceil(width / gap) + 2
    this.rows = Math.ceil(height / gap) + 2
    this.offsets = new Float32Array(this.columns * this.rows * 2)
    this.speeds = new Float32Array(this.columns * this.rows * 2)
    this.moving = false
  }

  /** Where the pointer is now, from the top left corner of the sheet. */
  point(x: number, y: number) {
    const { hand } = this
    hand.toX = x
    hand.toY = y
    // After a pause it starts where the pointer is, and does not fly in.
    if (!this.over && hand.press < 0.02) Object.assign(hand, { x, y })
    this.over = true
    this.moving = true
  }

  leave() {
    this.over = false
  }

  /** Moves the sheet on by a moment, in seconds. */
  step(time: number) {
    const { hand, columns, rows, offsets, speeds } = this
    const follow = 1 - Math.exp(-time * 16)
    const fromX = hand.x
    const fromY = hand.y
    hand.x += (hand.toX - hand.x) * follow
    hand.y += (hand.toY - hand.y) * follow
    const settle = 1 - Math.exp(-time * 12)
    hand.speedX += ((hand.x - fromX) / time - hand.speedX) * settle
    hand.speedY += ((hand.y - fromY) / time - hand.speedY) * settle
    hand.press += (Number(this.over) - hand.press) * (1 - Math.exp(-time * 6))

    const speed = Math.hypot(hand.speedX, hand.speedY)
    // A quick flick carries the dots further, but never without end.
    const carry = (drag * speed) / (speed + 420) / (speed + 1e-3)
    let energy = 0
    for (let row = 1; row < rows - 1; row++) {
      for (let column = 1; column < columns - 1; column++) {
        const at = (row * columns + column) * 2
        const awayX = column * gap - hand.x
        const awayY = row * gap - hand.y
        const far = Math.hypot(awayX, awayY) / reach
        let pushX = 0
        let pushY = 0
        if (far < 1) {
          const near = (1 - far * far) ** 2 * hand.press
          // Soft in the middle too, so the sheet opens without tearing.
          const out = (nudge * near * 1.8) / (far + 0.24) / reach
          pushX = awayX * out + hand.speedX * carry * near
          pushY = awayY * out + hand.speedY * carry * near
        }
        this.pull(at, pushX, time)
        this.pull(at + 1, pushY, time)
        energy = Math.max(
          energy,
          Math.abs(speeds[at]) + Math.abs(speeds[at + 1]),
          Math.abs(offsets[at]) + Math.abs(offsets[at + 1]),
        )
      }
    }
    for (let i = 0; i < offsets.length; i++) offsets[i] += speeds[i] * time
    this.moving = this.over || energy > 0.05
    if (!this.moving) {
      offsets.fill(0)
      speeds.fill(0)
    }
  }

  /** One spring, one axis: toward its target, and along with its neighbors. */
  private pull(i: number, target: number, time: number) {
    const { offsets, speeds, columns } = this
    const around =
      offsets[i - 2] +
      offsets[i + 2] +
      offsets[i - columns * 2] +
      offsets[i + columns * 2] -
      4 * offsets[i]
    speeds[i] +=
      time *
      (stiffness * (target - offsets[i]) +
        sharing * around -
        damping * speeds[i])
  }
}
