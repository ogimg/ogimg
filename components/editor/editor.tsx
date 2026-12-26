'use client'

import {
  Check,
  ChevronDown,
  Download,
  Eye,
  LayoutGrid,
  PanelLeft,
  Plus,
  Redo2,
  Undo2,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Brand } from '@/components/brand'
import { Preferences } from '@/components/theme/preferences'
import { addScreenshot } from '@/lib/editor/layout'
import { sizes, templates } from '@/lib/editor/templates'
import type { Design } from '@/lib/editor/types'
import { readAsset } from '@/lib/editor/upload'
import { useDesign } from '@/lib/editor/use-design'
import { playSound } from '@/lib/sound'
import { Artboard } from './artboard'
import type { Asset } from './controls'
import { DesignCanvas } from './design-canvas'
import styles from './editor.module.css'
import { Inspector, type Section } from './inspector'
import { OutputDialog } from './output'

function TemplateList({
  design,
  choose,
}: {
  design: Design
  choose: (design: Design) => void
}) {
  return (
    <>
      <h2>
        <LayoutGrid size={17} /> Templates
      </h2>
      <div className={styles.list}>
        <button
          type="button"
          className={styles.blank}
          onClick={() =>
            choose({
              ...templates[0].design,
              templateId: '',
              title: '',
              subtitle: '',
              mark: 'none',
              background: 'solid',
              paper: '#ffffff',
              x: 50,
              y: 50,
              align: 'center',
            })
          }
        >
          <Plus size={17} /> Blank canvas
        </button>
        {templates.map((item) => {
          const active = item.id === design.templateId
          return (
            <button
              key={item.id}
              type="button"
              aria-label={`Apply ${item.name} template`}
              aria-pressed={active}
              onClick={() => choose(item.design)}
            >
              <DesignCanvas design={item.design} scale={0.4} />
              <span>
                {item.name} {active && <Check size={15} />}
              </span>
            </button>
          )
        })}
      </div>
    </>
  )
}

function CanvasSize({
  design,
  resize,
}: {
  design: Design
  resize: (size: Partial<Design>) => void
}) {
  const picked = sizes.findIndex(
    (item) => item.width === design.width && item.height === design.height,
  )
  return (
    <label className={styles.size}>
      <span>{sizes[picked]?.name}</span>
      {design.width} × {design.height}
      <ChevronDown size={14} />
      <select
        aria-label="Canvas size"
        value={picked}
        onChange={(event) => {
          const { width, height } = sizes[Number(event.target.value)]
          resize({ width, height })
        }}
      >
        {sizes.map((size, index) => (
          <option key={size.name} value={index}>
            {size.name} · {size.width} × {size.height}
          </option>
        ))}
      </select>
    </label>
  )
}

export function Editor() {
  const {
    design,
    ready,
    saveError,
    update,
    replace,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useDesign()
  const [section, setSection] = useState<Section>('Text')
  const [output, setOutput] = useState<'export' | 'preview' | null>(null)
  const [collapsed, setCollapsed] = useState(false)
  const [error, setError] = useState('')
  const pendingUpload = useRef<Partial<Record<Asset, File>>>({})
  const drawer = useRef<HTMLDialogElement>(null)
  const inspector = useRef<HTMLElement>(null)

  const upload = useCallback(
    async (file: File, asset: Asset) => {
      pendingUpload.current[asset] = file
      setError('')
      try {
        const { data, ratio } = await readAsset(file)
        if (file !== pendingUpload.current[asset]) return
        if (asset === 'screenshot') {
          update((current) => addScreenshot(current, data, ratio))
          setSection('Image')
        } else if (asset === 'logo') {
          update({ logo: data, mark: 'custom' })
        } else {
          update({ wallpaper: data, background: 'image', texture: 100 })
        }
      } catch (cause) {
        if (file === pendingUpload.current[asset] && cause instanceof Error)
          setError(cause.message)
      } finally {
        if (file === pendingUpload.current[asset])
          delete pendingUpload.current[asset]
      }
    },
    [update],
  )

  useEffect(() => {
    if (output || !ready) return
    function shortcuts(event: KeyboardEvent) {
      if (drawer.current?.open || !(event.metaKey || event.ctrlKey)) return
      if (event.key.toLowerCase() === 'e') {
        event.preventDefault()
        setOutput('export')
      }
      if (
        event.target instanceof HTMLElement &&
        event.target.matches('input, textarea, select, [contenteditable]')
      )
        return
      if (event.key.toLowerCase() === 'z') {
        event.preventDefault()
        if (event.shiftKey) redo()
        else undo()
      }
    }
    function paste(event: ClipboardEvent) {
      const file = event.clipboardData?.files[0]
      if (!file || drawer.current?.open) return
      event.preventDefault()
      upload(file, 'screenshot')
    }
    window.addEventListener('keydown', shortcuts)
    window.addEventListener('paste', paste)
    return () => {
      window.removeEventListener('keydown', shortcuts)
      window.removeEventListener('paste', paste)
    }
  }, [ready, output, undo, redo, upload])

  function choose(template: Design) {
    pendingUpload.current = {}
    playSound('select')
    replace({ ...template, width: design.width, height: design.height })
    drawer.current?.close()
    setSection('Text')
    setError('')
  }

  function editText() {
    setSection('Text')
    requestAnimationFrame(() => {
      const title = inspector.current?.querySelector('textarea')
      title?.closest('details')?.setAttribute('open', '')
      title?.select()
    })
  }

  return (
    <main
      className={styles.editor}
      aria-label="Image editor"
      aria-busy={!ready}
      inert={!ready}
    >
      <header className={styles.header}>
        <div className={styles.actions}>
          <Brand />
          <div className={styles.divider} />
          <button
            type="button"
            className={`icon-btn ${styles.toggle}`}
            title="Toggle templates"
            aria-label="Toggle templates"
            aria-pressed={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
          >
            <PanelLeft />
          </button>
          <button
            type="button"
            className={`icon-btn ${styles.mobile}`}
            title="Templates"
            aria-label="Templates"
            onClick={() => drawer.current?.showModal()}
          >
            <LayoutGrid />
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Undo (⌘/Ctrl Z)"
            aria-label="Undo"
            disabled={!canUndo}
            onClick={undo}
          >
            <Undo2 />
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Redo (⌘/Ctrl Shift Z)"
            aria-label="Redo"
            disabled={!canRedo}
            onClick={redo}
          >
            <Redo2 />
          </button>
        </div>
        <CanvasSize design={design} resize={update} />
        <div className={styles.actions}>
          <Preferences />
          <div className={styles.divider} />
          <button
            type="button"
            className="action"
            aria-label="Preview"
            title="Social preview"
            onClick={() => setOutput('preview')}
          >
            <Eye size={16} />
            <span>Preview</span>
          </button>
          <button
            type="button"
            className="action primary"
            title="Export (⌘/Ctrl E)"
            disabled={!ready}
            onClick={() => setOutput('export')}
          >
            <Download size={16} />
            Export
          </button>
        </div>
      </header>
      <div className={styles.layout}>
        {!collapsed && (
          <aside className={styles.rail}>
            <TemplateList design={design} choose={choose} />
          </aside>
        )}
        <Artboard
          design={design}
          section={section}
          update={update}
          onEditText={editText}
          onDrop={(file) => upload(file, 'screenshot')}
        />
        <aside className={styles.inspector} ref={inspector}>
          <Inspector
            design={design}
            section={section}
            select={setSection}
            update={update}
            upload={upload}
          />
          {(error || saveError) && (
            <div className={styles.error} role="alert">
              {error ||
                'Local save unavailable. Export your image before closing.'}
              {error && (
                <button
                  type="button"
                  aria-label="Dismiss"
                  onClick={() => setError('')}
                >
                  <X size={16} />
                </button>
              )}
            </div>
          )}
        </aside>
      </div>
      {output && (
        <OutputDialog
          design={design}
          mode={output}
          onClose={() => setOutput(null)}
        />
      )}
      <dialog
        ref={drawer}
        className={styles.drawer}
        aria-label="Templates"
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) drawer.current?.close()
        }}
      >
        <div>
          <button
            type="button"
            aria-label="Close templates"
            className="icon-btn"
            onClick={() => drawer.current?.close()}
          >
            <X />
          </button>
          <TemplateList design={design} choose={choose} />
        </div>
      </dialog>
    </main>
  )
}
