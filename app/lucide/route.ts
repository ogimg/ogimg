import nodes from 'lucide-static/icon-nodes.json'
import tags from 'lucide-static/tags.json'
import type { IconEntry } from '@/lib/editor/more-icons'
import { type IconNode, nodePath } from '@/lib/editor/more-icons'

export const dynamic = 'force-static'

const words = tags as Record<string, string[]>

/** Every Lucide icon as lines to draw, for the search in the editor. */
export const GET = () =>
  Response.json(
    Object.entries(nodes as unknown as Record<string, IconNode[]>).map(
      ([name, parts]): IconEntry => [
        name,
        parts.map(nodePath),
        words[name]?.join(' ') ?? '',
      ],
    ),
  )
