/** One Lucide icon: its name, the lines it is drawn with, and its tags. */
export type IconEntry = [name: string, paths: string[], also: string]

/** A part of an icon, the way Lucide writes it down. */
export type IconNode = [
  tag: string,
  attributes: Record<string, string | number | undefined>,
]

/** "arrow-up-right" is "Arrow up right" to people. */
export const iconLabel = (name: string) =>
  `${name[0].toUpperCase()}${name.slice(1).replaceAll('-', ' ')}`

/** Any part of an icon as a path, which is the one thing the canvas draws. */
export function nodePath([tag, attributes]: IconNode) {
  const of = (name: string) => Number(attributes[name] ?? 0)
  switch (tag) {
    case 'path':
      return String(attributes.d)
    case 'line':
      return `M${of('x1')} ${of('y1')}L${of('x2')} ${of('y2')}`
    case 'polyline':
      return `M${attributes.points}`
    case 'polygon':
      return `M${attributes.points}Z`
    case 'circle':
    case 'ellipse': {
      const rx = of('r') || of('rx')
      const ry = of('r') || of('ry')
      const turn = `a${rx} ${ry} 0 1 0`
      return `M${of('cx') - rx} ${of('cy')}${turn} ${rx * 2} 0${turn} ${-rx * 2} 0Z`
    }
    case 'rect': {
      const [x, y, width, height] = ['x', 'y', 'width', 'height'].map(of)
      const r = of('rx') || of('ry')
      const corner = (dx: number, dy: number) =>
        r ? `a${r} ${r} 0 0 1 ${dx} ${dy}` : ''
      return [
        `M${x + r} ${y}h${width - r * 2}${corner(r, r)}`,
        `v${height - r * 2}${corner(-r, r)}`,
        `h${r * 2 - width}${corner(-r, -r)}`,
        `v${r * 2 - height}${corner(r, -r)}Z`,
      ].join('')
    }
    default:
      throw new Error(`Cannot draw a ${tag}.`)
  }
}
