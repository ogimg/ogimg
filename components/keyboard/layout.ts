export type KeyTone = 'plain' | 'quiet' | 'ink'

export type KeyShape = {
  /** `KeyboardEvent.code` of the real key. */
  code: string
  legend: string
  /** In quarters of a normal key, so a row is always sixty wide. */
  span: number
  tone: KeyTone
}

const key = (
  code: string,
  legend: string,
  width = 1,
  tone: KeyTone = 'plain',
): KeyShape => ({ code, legend, span: width * 4, tone })

const letters = (row: string) =>
  [...row].map((letter) => key(`Key${letter}`, letter))

const digits = [...'1234567890'].map((digit) => key(`Digit${digit}`, digit))

/** A compact board of five rows, each fifteen keys wide. */
export const keyboardRows: KeyShape[][] = [
  [
    key('Escape', 'esc', 1, 'ink'),
    ...digits,
    key('Minus', '−'),
    key('Equal', '='),
    key('Backspace', '⌫', 2, 'quiet'),
  ],
  [
    key('Tab', 'tab', 1.5, 'quiet'),
    ...letters('QWERTYUIOP'),
    key('BracketLeft', '['),
    key('BracketRight', ']'),
    key('Backslash', '\\', 1.5, 'quiet'),
  ],
  [
    key('CapsLock', 'caps', 1.75, 'quiet'),
    ...letters('ASDFGHJKL'),
    key('Semicolon', ';'),
    key('Quote', "'"),
    key('Enter', 'return', 2.25, 'ink'),
  ],
  [
    key('ShiftLeft', '⇧', 2.25, 'quiet'),
    ...letters('ZXCVBNM'),
    key('Comma', ','),
    key('Period', '.'),
    key('Slash', '/'),
    key('ShiftRight', '⇧', 1.75, 'quiet'),
    key('ArrowUp', '↑', 1, 'quiet'),
  ],
  [
    key('ControlLeft', '⌃', 1.25, 'quiet'),
    key('AltLeft', '⌥', 1.25, 'quiet'),
    key('MetaLeft', '⌘', 1.25, 'quiet'),
    key('Space', '', 6.25),
    key('MetaRight', '⌘', 1, 'quiet'),
    key('AltRight', '⌥', 1, 'quiet'),
    key('ArrowLeft', '←', 1, 'quiet'),
    key('ArrowDown', '↓', 1, 'quiet'),
    key('ArrowRight', '→', 1, 'quiet'),
  ],
]

export type KeySound = {
  /** Width in normal keys. */
  size: number
  /** Its place in the board, so each key has its own voice. */
  seed: number
  /** From -1 at the left edge to 1 at the right. */
  side: number
}

/** What a key sounds like follows from its size and where it sits. */
const sounds = new Map(
  keyboardRows.flatMap((row, line) => {
    let left = 0
    return row.map(({ code, span }, index): [string, KeySound] => {
      const side = (left + span / 2) / 30 - 1
      left += span
      return [code, { size: span / 4, seed: line * 20 + index + 1, side }]
    })
  }),
)

export const soundOf = (code: string) => sounds.get(code)

const legends = new Map(
  keyboardRows.flat().map(({ code, legend }) => [code, legend]),
)

export const legendOf = (code: string) => legends.get(code) ?? ''
