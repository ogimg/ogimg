import { type CSSProperties, useEffect, useRef } from 'react'
import type { TextLayer } from '@/lib/editor/types'
import { fontFamily } from '@/lib/fonts'
import { layoutText, refitText } from '@/lib/render/text'
import { useEditorStore } from '../context'

/** Edits text where it sits. It mirrors the canvas metrics line for line. */
export function TextEditor({
  layer,
  zoom,
  style,
}: {
  layer: TextLayer
  zoom: number
  style: CSSProperties
}) {
  const store = useEditorStore()
  const input = useRef<HTMLTextAreaElement>(null)
  const { padX, padY } = layoutText(layer)

  useEffect(() => {
    input.current?.focus({ preventScroll: true })
    input.current?.select()
  }, [])

  // Leaving an empty text layer behind would be an invisible obstacle.
  useEffect(
    () => () => {
      const { design, removeLayers, selection, select } = store.getState()
      const current = design.layers.find((item) => item.id === layer.id)
      if (current?.type === 'text' && !current.text.trim()) {
        removeLayers([layer.id])
        select(selection.filter((id) => id !== layer.id))
      }
    },
    [store, layer.id],
  )

  return (
    <textarea
      ref={input}
      data-stage-ui
      aria-label="Edit text"
      value={layer.text}
      spellCheck={false}
      onChange={(event) =>
        store
          .getState()
          .updateLayers(
            [layer.id],
            (current) =>
              current.type === 'text'
                ? refitText(current, { text: event.target.value })
                : current,
            `type-${layer.id}`,
          )
      }
      onKeyDown={(event) => {
        event.stopPropagation()
        if (
          event.key === 'Escape' ||
          (event.key === 'Enter' && (event.metaKey || event.ctrlKey))
        ) {
          event.preventDefault()
          store.getState().edit(null)
        }
      }}
      onBlur={() => {
        if (store.getState().editing === layer.id) store.getState().edit(null)
      }}
      className="absolute z-10 resize-none overflow-hidden border-0 bg-transparent p-0 outline-2 outline-ink outline-offset-0 selection:bg-ink/30 selection:text-inherit"
      style={{
        ...style,
        padding: `${padY * zoom}px ${padX * zoom}px`,
        // A hair of extra width stops the browser wrapping a snug line.
        width: `calc(${style.width} + 2px)`,
        fontFamily: fontFamily(layer.font),
        fontSize: layer.size * zoom,
        fontWeight: layer.weight,
        fontStyle: layer.italic ? 'italic' : 'normal',
        lineHeight: layer.lineHeight,
        letterSpacing: `${layer.tracking}em`,
        textAlign: layer.align,
        color: layer.color,
        backgroundColor: layer.fill || undefined,
        borderRadius: layer.fill ? layer.size * zoom * 0.42 : undefined,
        whiteSpace: layer.sizing === 'hug' ? 'pre' : 'pre-wrap',
        overflowWrap: 'anywhere',
        opacity: layer.opacity / 100,
      }}
    />
  )
}
