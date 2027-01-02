import { builders } from './builders'
import { code } from './code'
import { design } from './design'
import { gallery } from './gallery'
import { github } from './github'
import { glass } from './glass'
import { graphs } from './graphs'
import { ideas } from './ideas'
import { inks } from './inks'
import type { Template, TemplateGroup } from './kit'
import { lines } from './lines'
import { originals } from './originals'
import { people } from './people'
import { scenic } from './scenic'
import { stacks } from './stacks'
import { stats } from './stats'
import { studio } from './studio'

export type { Template, TemplateGroup } from './kit'

/** One from each set in turn, so every screen of them is varied. */
function weave(...sets: Template[][]) {
  const rounds = Math.max(...sets.map((set) => set.length))
  return Array.from({ length: rounds }, (_, i) =>
    sets.flatMap((set) => set.slice(i, i + 1)),
  ).flat()
}

export const templates = weave(
  scenic,
  glass,
  lines,
  graphs,
  builders,
  github,
  code,
  stacks,
  design,
  stats,
  studio,
  people,
  inks,
  gallery,
  ideas,
  originals,
)

export const templateGroups: TemplateGroup[] = [
  'Launch',
  'Code',
  'Data',
  'Writing',
  'Portfolio',
  'Glass',
  'Art',
]

export const findTemplate = (id: string | null) =>
  templates.find((item) => item.id === id)
