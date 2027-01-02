/** Distance between two points that are followed, in CSS pixels. */
export const gap = 16
/** How far around the pointer the mist feels it, in CSS pixels. */
const reach = 170
/** How much a moving pointer opens it: 1 would empty the middle. */
const open = 0.9
/** The part of that which is left while the pointer rests. */
const resting = 0.62
/** How far a quick move can carry it along, in CSS pixels. */
const carry = 54
/** It parts quickly, and takes its time to close. */
const parting = 46
const closing = 7

/**
 * What the pointer does to the clouds. It parts them and draws them along, and
 * they drift together again behind it. Every point is a spring without a
 * bounce, so nothing swings and no wave runs out.
 */
export class Wind {
  columns = 0
  rows = 0
  /** How far the mist has been moved here: x and y in turn, in CSS pixels. */
  offsets = new Float32Array(0)
  speeds = new Float32Array(0)
  moving = false
  hand = { x: 0, y: 0, toX: 0, toY: 0, speedX: 0, speedY: 0, press: 0 }
  private over = false

  resize(width: number, height: number) {
    this.columns = Math.ceil(width / gap) + 2
    this.rows = Math.ceil(height / gap) + 2
    this.offsets = new Float32Array(this.columns * this.rows * 2)
    this.speeds = new Float32Array(this.columns * this.rows * 2)
    this.moving = false
  }

  /** Where the pointer is now, from the top left corner of the clouds. */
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

  /** Moves everything on by a moment, in seconds. */
  step(time: number) {
    const { hand, columns, rows, offsets, speeds } = this
    const follow = 1 - Math.exp(-time * 11)
    const fromX = hand.x
    const fromY = hand.y
    hand.x += (hand.toX - hand.x) * follow
    hand.y += (hand.toY - hand.y) * follow
    const settle = 1 - Math.exp(-time * 8)
    hand.speedX += ((hand.x - fromX) / time - hand.speedX) * settle
    hand.speedY += ((hand.y - fromY) / time - hand.speedY) * settle
    const speed = Math.hypot(hand.speedX, hand.speedY)
    // It opens with the movement, and relaxes when the pointer rests.
    const wanted = this.over
      ? resting + (1 - resting) * Math.min(1, speed / 260)
      : 0
    const change = wanted > hand.press ? 7 : 2.2
    hand.press += (wanted - hand.press) * (1 - Math.exp(-time * change))
    const along = carry / (speed + 700)
    let energy = 0
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const i = (row * columns + column) * 2
        const awayX = column * gap - hand.x
        const awayY = row * gap - hand.y
        const far = (awayX * awayX + awayY * awayY) / (reach * reach)
        const near = far < 1 ? (1 - far) ** 2 * hand.press : 0
        const toX = near * (awayX * open + hand.speedX * along)
        const toY = near * (awayY * open + hand.speedY * along)
        const pull = closing + (parting - closing) * Math.min(1, near * 2)
        const calm = 2 * Math.sqrt(pull)
        speeds[i] += time * (pull * (toX - offsets[i]) - calm * speeds[i])
        speeds[i + 1] +=
          time * (pull * (toY - offsets[i + 1]) - calm * speeds[i + 1])
        offsets[i] += speeds[i] * time
        offsets[i + 1] += speeds[i + 1] * time
        energy = Math.max(
          energy,
          Math.abs(offsets[i]) + Math.abs(offsets[i + 1]),
          Math.abs(speeds[i]) + Math.abs(speeds[i + 1]),
        )
      }
    }
    this.moving = this.over || energy > 0.2
    if (!this.moving) {
      offsets.fill(0)
      speeds.fill(0)
    }
  }
}
