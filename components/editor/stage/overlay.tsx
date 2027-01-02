import type { CSSProperties } from 'react'
import { boundsToBox, unionBounds } from '@/lib/editor/geometry'
import type { Box, Layer } from '@/lib/editor/types'
import { cn } from '@/lib/utils'
import { layerHandles } from './transform'
import type { Feedback } from './use-stage-gestures'

type Place = (box: Box) => CSSProperties

const cursors = ['ns-resize', 'nesw-resize', 'ew-resize', 'nwse-resize']

/** Picks the resize cursor that matches the handle after rotation. */
function cursorFor(x: number, y: number, rotation: number) {
  const angle = (Math.atan2(x, -y) * 180) / Math.PI + rotation
  return cursors[((Math.round(angle / 45) % 4) + 4) % 4]
}

function Frame({
  box,
  handles,
  place,
  locked,
}: {
  box: Box
  handles: { x: number; y: number }[]
  place: Place
  locked?: boolean
}) {
  return (
    <div
      className={cn(
        'pointer-events-none absolute border-[1.5px] border-ink',
        locked && 'border-dashed opacity-60',
      )}
      style={place(box)}
    >
      {!locked &&
        handles.map(({ x, y }) => (
          <span
            key={`${x},${y}`}
            data-handle={`${x},${y}`}
            className="-translate-x-1/2 -translate-y-1/2 pointer-events-auto absolute grid size-6 touch-none place-items-center"
            style={{
              left: `${(x + 1) * 50}%`,
              top: `${(y + 1) * 50}%`,
              cursor: cursorFor(x, y, box.rotation),
            }}
          >
            <span
              className={cn(
                'block border-[1.5px] border-ink bg-white shadow-sm',
                x && y ? 'size-2.5 rounded-full' : 'rounded-full',
                x && !y && 'h-4 w-1.5',
                y && !x && 'h-1.5 w-4',
              )}
            />
          </span>
        ))}
      {!locked && (
        <span
          data-handle="rotate"
          className="-translate-x-1/2 pointer-events-auto absolute top-full left-1/2 grid h-10 w-8 cursor-grab touch-none place-items-end justify-center pb-1 active:cursor-grabbing"
        >
          <span className="grid size-5 place-items-center rounded-full border-[1.5px] border-ink bg-white shadow-sm">
            <svg
              viewBox="0 0 12 12"
              className="size-3 text-[#2440ff]"
              aria-hidden="true"
            >
              <path
                d="M9.6 6a3.6 3.6 0 1 1-1.1-2.6M8.7 1.4v2.2H6.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </span>
      )}
    </div>
  )
}

export function Overlay({
  selected,
  hovered,
  feedback,
  place,
  editing,
}: {
  selected: Layer[]
  /** The layer or the whole group under the pointer. */
  hovered: Box | null
  feedback: Feedback
  place: Place
  editing: boolean
}) {
  const several = selected.length > 1
  // Lines around every piece of a component would hide the component.
  const single = selected[0]?.group?.id
  const isGroup =
    several && single && selected.every((layer) => layer.group?.id === single)
  return (
    <>
      {hovered && (
        <div
          className="pointer-events-none absolute border-[1.5px] border-ink/70"
          style={place(hovered)}
        />
      )}
      {!editing &&
        !isGroup &&
        selected.map((layer) =>
          several ? (
            <div
              key={layer.id}
              className="pointer-events-none absolute border border-ink/60"
              style={place(layer)}
            />
          ) : (
            <Frame
              key={layer.id}
              box={layer}
              handles={layerHandles(layer)}
              place={place}
              locked={layer.locked}
            />
          ),
        )}
      {several && (
        <Frame
          box={boundsToBox(unionBounds(selected))}
          handles={[
            { x: -1, y: -1 },
            { x: 1, y: -1 },
            { x: 1, y: 1 },
            { x: -1, y: 1 },
          ]}
          place={place}
          locked={selected.every((layer) => layer.locked)}
        />
      )}
      {feedback.guides.map((guide) => (
        <span
          key={guide.axis}
          className="pointer-events-none absolute bg-[#ff3d81]"
          style={{
            ...place(
              guide.axis === 'x'
                ? boundsToBox({
                    left: guide.at,
                    right: guide.at,
                    top: guide.from,
                    bottom: guide.to,
                  })
                : boundsToBox({
                    left: guide.from,
                    right: guide.to,
                    top: guide.at,
                    bottom: guide.at,
                  }),
            ),
            [guide.axis === 'x' ? 'width' : 'height']: 1,
          }}
        />
      ))}
      {feedback.marquee && (
        <span
          className="pointer-events-none absolute rounded-[3px] border border-ink bg-ink/10"
          style={place(boundsToBox(feedback.marquee))}
        />
      )}
      {feedback.note && (
        <span
          className="pointer-events-none absolute z-10 whitespace-nowrap rounded-lg bg-foreground px-2 py-1 font-medium text-[11px] text-background tabular-nums"
          style={{ left: feedback.note.x + 16, top: feedback.note.y + 16 }}
        >
          {feedback.note.text}
        </span>
      )}
    </>
  )
}
