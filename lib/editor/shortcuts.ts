import type { Tool } from './types'

/** One letter picks a tool. */
export const toolKeys: Record<string, Tool> = {
  v: 'select',
  h: 'hand',
  t: 'text',
  r: 'rect',
  o: 'ellipse',
  l: 'line',
  a: 'arrow',
  p: 'pen',
  m: 'highlighter',
  n: 'step',
  b: 'redact',
}

/** With Shift held, these remix the backdrop. */
export const mixKeys: Record<string, 'colors' | 'layout' | 'all'> = {
  c: 'colors',
  l: 'layout',
  r: 'all',
}

/** Physical keys, named as `KeyboardEvent.code` names them. */
export type Shortcut = { label: string; keys: string[] }

const letter = (label: string, key: string): Shortcut => ({
  label,
  keys: [`Key${key}`],
})
const shift = (label: string, key: string): Shortcut => ({
  label,
  keys: ['ShiftLeft', `Key${key}`],
})
const command = (label: string, ...keys: string[]): Shortcut => ({
  label,
  keys: ['MetaLeft', ...keys],
})

/** What the landing page teaches. The editor answers to every one of them. */
export const shortcutGroups: { title: string; shortcuts: Shortcut[] }[] = [
  {
    title: 'Add',
    shortcuts: [
      letter('Text', 'T'),
      letter('Image', 'I'),
      letter('Logo', 'G'),
      letter('Website', 'W'),
      letter('Rectangle', 'R'),
      letter('Arrow', 'A'),
      letter('Pen', 'P'),
      letter('Steps', 'N'),
      letter('Redact', 'B'),
    ],
  },
  {
    title: 'Arrange',
    shortcuts: [
      letter('Select', 'V'),
      letter('Hand', 'H'),
      command('Duplicate', 'KeyD'),
      command('Group', 'KeyG'),
      command('Bring forward', 'BracketRight'),
      command('Send backward', 'BracketLeft'),
      command('Undo', 'KeyZ'),
      command('Redo', 'ShiftLeft', 'KeyZ'),
    ],
  },
  {
    title: 'Finish',
    shortcuts: [
      shift('New colors', 'C'),
      shift('New layout', 'L'),
      shift('Surprise me', 'R'),
      command('Export', 'KeyE'),
      command('Copy image', 'ShiftLeft', 'KeyC'),
      command('Fit to screen', 'Digit0'),
      command('Zoom in', 'Equal'),
      command('Zoom out', 'Minus'),
    ],
  },
]

export const shortcuts = shortcutGroups.flatMap((group) => group.shortcuts)

/** Both sides of the keyboard count, and so does Ctrl on Windows. */
const same: Record<string, string> = {
  ShiftRight: 'ShiftLeft',
  MetaRight: 'MetaLeft',
  ControlLeft: 'MetaLeft',
  ControlRight: 'MetaLeft',
  AltRight: 'AltLeft',
}

/** The shortcut that exactly these keys make, if there is one. */
export function findShortcut(held: Iterable<string>) {
  const keys = new Set([...held].map((code) => same[code] ?? code))
  return shortcuts.find(
    (item) =>
      item.keys.length === keys.size && item.keys.every((key) => keys.has(key)),
  )
}
