'use client'

import { ALargeSmall } from 'lucide-react'
import { Card, Tile, TileGrid } from '@/components/fields'
import { type FontPair, fontList, fontPairs } from '@/lib/editor/fonts'
import type { Design, TextLayer } from '@/lib/editor/types'
import { fontFamily } from '@/lib/fonts'
import { useEditor } from '../context'
import { useCommands } from '../use-commands'

/** The faces a design is set in: its largest words and its smallest. */
function facesOf({ layers }: Design) {
  const texts = layers
    .filter((layer): layer is TextLayer => layer.type === 'text')
    .toSorted((a, b) => b.size - a.size)
  return texts.length ? `${texts[0].font} ${texts.at(-1)?.font}` : ''
}

const keyOf = ({ title, body }: FontPair) => `${title} ${body}`

/** Two faces for the whole design, chosen with one press. */
export function FontPairsCard() {
  const commands = useCommands()
  const faces = useEditor((state) => facesOf(state.design))
  if (!faces) return null
  const current = fontPairs.find((pair) => keyOf(pair) === faces)
  return (
    <Card
      folded
      id="font-pairs"
      title="Font pairs"
      icon={ALargeSmall}
      summary={current?.name}
    >
      <TileGrid columns={2} limit={6}>
        {fontPairs.map((pair) => (
          <Tile
            key={pair.name}
            label={pair.name}
            selected={pair === current}
            onSelect={() => commands.setPair(pair)}
            className="[&>span:first-child]:aspect-[8/5]"
          >
            <span
              title={`${fontList[pair.title].label} and ${fontList[pair.body].label}`}
              className="grid justify-items-center gap-0.5"
            >
              <span
                className="text-[27px] leading-[1.1]"
                style={{
                  fontFamily: fontFamily(pair.title),
                  fontWeight: pair.weight,
                  letterSpacing: `${fontList[pair.title].tracking}em`,
                }}
              >
                Headline
              </span>
              <span
                className="text-[12px] text-muted-foreground"
                style={{ fontFamily: fontFamily(pair.body) }}
              >
                and the small print
              </span>
            </span>
          </Tile>
        ))}
      </TileGrid>
    </Card>
  )
}
