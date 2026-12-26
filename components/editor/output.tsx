'use client'

import { Check, Copy, Download, LoaderCircle, X } from 'lucide-react'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { DesignCanvas } from '@/components/editor/design-canvas'
import { renderDesign } from '@/lib/editor/render'
import type { Design } from '@/lib/editor/types'
import { playSound } from '@/lib/sound'
import styles from './output.module.css'

type OutputProps = {
  mode: 'preview' | 'export'
  design: Design
  onClose: () => void
}

const formats = { PNG: 'image/png', JPEG: 'image/jpeg', WebP: 'image/webp' }
type Format = keyof typeof formats

async function encode(design: Design, scale: number, format: Format) {
  const canvas = await renderDesign(design, scale)
  const mime = formats[format]
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob?.type === mime) resolve(blob)
        else reject(new Error('Image encoding failed'))
      },
      mime,
      0.95,
    )
  })
}

function download(blob: Blob, filename: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 30_000)
}

function useFeedback() {
  const [busy, setBusy] = useState('')
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!success) return
    const timer = window.setTimeout(() => setSuccess(''), 2000)
    return () => window.clearTimeout(timer)
  }, [success])

  async function run(
    action: string,
    task: () => Promise<void>,
    failure: string,
  ) {
    setError('')
    setBusy(action)
    setSuccess('')
    try {
      await task()
      setSuccess(action)
      playSound('export')
    } catch {
      setError(failure)
    } finally {
      setBusy('')
    }
  }

  return { busy, success, error, run }
}

function Choices<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly T[]
  value: T
  onChange: (option: NoInfer<T>) => void
}) {
  const name = useId()
  return (
    <fieldset className={styles.choices}>
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label key={option}>
          <input
            type="radio"
            className="sr-only"
            name={name}
            checked={option === value}
            onChange={() => onChange(option)}
          />
          {option}
        </label>
      ))}
    </fieldset>
  )
}

function ExportImage({ design }: { design: Design }) {
  const [format, setFormat] = useState<Format>('PNG')
  const [resolution, setResolution] = useState<'1×' | '2×'>('1×')
  const [filename, setFilename] = useState('og-image')
  const { busy, success, error, run } = useFeedback()
  const scale = resolution === '1×' ? 1 : 2
  const extension = format === 'JPEG' ? 'jpg' : format.toLowerCase()
  const name = filename
    .trim()
    .replace(/\.(png|jpe?g|webp)$/i, '')
    .replace(/[\\/:*?"<>|]/g, '-')

  function copyImage() {
    run(
      'copy',
      async () => {
        // Keep clipboard.write in the user gesture while the canvas renders.
        const item = new ClipboardItem({
          'image/png': encode(design, scale, 'PNG'),
        })
        await navigator.clipboard.write([item])
      },
      'Couldn’t copy the image. Allow clipboard access or download it instead.',
    )
  }

  function saveImage() {
    run(
      'download',
      async () => {
        const image = await encode(design, scale, format)
        download(image, `${name || 'og-image'}.${extension}`)
      },
      'Couldn’t export this image. Try PNG at 1×.',
    )
  }

  const CopyIcon =
    busy === 'copy' ? LoaderCircle : success === 'copy' ? Check : Copy
  const DownloadIcon =
    busy === 'download'
      ? LoaderCircle
      : success === 'download'
        ? Check
        : Download

  return (
    <>
      <div className={styles.art}>
        <DesignCanvas design={design} className={styles.artCanvas} />
      </div>
      <label className={styles.field}>
        File name
        <span className={styles.input}>
          <input
            value={filename}
            placeholder="og-image"
            maxLength={90}
            onChange={(event) => setFilename(event.target.value)}
          />
          .{extension}
        </span>
      </label>
      <div className={styles.settings}>
        <Choices
          label="Format"
          options={Object.keys(formats) as Format[]}
          value={format}
          onChange={setFormat}
        />
        <Choices
          label="Resolution"
          options={['1×', '2×'] as const}
          value={resolution}
          onChange={setResolution}
        />
      </div>
      <div className={styles.resolution}>
        {design.width * scale} × {design.height * scale} px
      </div>
      <div className={styles.actions} aria-live="polite">
        <button
          type="button"
          disabled={!!busy}
          onClick={copyImage}
          aria-busy={busy === 'copy'}
        >
          <CopyIcon size={16} />
          {success === 'copy' ? 'Copied' : 'Copy PNG'}
        </button>
        <button
          type="button"
          disabled={!!busy}
          onClick={saveImage}
          aria-busy={busy === 'download'}
        >
          <DownloadIcon size={16} />
          {success === 'download' ? 'Downloaded' : 'Download'}
        </button>
      </div>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </>
  )
}

function parseImageUrl(input: string) {
  try {
    const url = new URL(input)
    if (!/^https?:$/.test(url.protocol) || url.username || url.password)
      return null
    return url
  } catch {
    return null
  }
}

function SocialPreview({ design }: { design: Design }) {
  const [site, setSite] = useState<'LinkedIn' | 'X' | 'Slack'>('LinkedIn')
  const [input, setInput] = useState('https://example.com/og-image.png')
  const { busy, success, error, run } = useFeedback()
  const fieldId = useId()
  const url = parseImageUrl(input)
  const domain = url?.host || 'example.com'
  const tag = url
    ? `<meta property="og:image" content="${url.href.replaceAll('&', '&amp;')}" />`
    : ''
  const title = design.title.trim() || domain

  return (
    <>
      <Choices
        label="Preview on"
        options={['LinkedIn', 'X', 'Slack'] as const}
        value={site}
        onChange={setSite}
      />
      <div className={styles.preview} data-site={site}>
        <div className={styles.previewImage}>
          <DesignCanvas design={design} className={styles.previewCanvas} />
          {site === 'X' && <strong>{title}</strong>}
        </div>
        <div className={styles.summary}>
          {site !== 'X' && <strong>{title}</strong>}
          <span>{domain}</span>
          {site === 'Slack' && design.subtitle && <p>{design.subtitle}</p>}
        </div>
      </div>
      <label className={styles.field}>
        Hosted image URL
        <span className={styles.input}>
          <input
            type="url"
            value={input}
            spellCheck={false}
            placeholder="https://example.com/og-image.png"
            aria-invalid={!url}
            aria-describedby={fieldId}
            onChange={(event) => setInput(event.target.value)}
          />
        </span>
      </label>
      <p className={styles.hint} id={fieldId}>
        {url
          ? 'Upload your export to this URL and add the tag to your page’s <head>.'
          : 'Enter a complete URL starting with https:// or http://.'}
      </p>
      <div className={styles.actions} aria-live="polite">
        <button
          type="button"
          disabled={!tag || !!busy}
          onClick={() =>
            run(
              'tag',
              () => navigator.clipboard.writeText(tag),
              'Copy the tag below or allow clipboard access and try again.',
            )
          }
        >
          {success ? <Check size={16} /> : <Copy size={16} />}
          {success ? 'Copied' : 'Copy og:image tag'}
        </button>
      </div>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
          <code>{tag}</code>
        </p>
      )}
    </>
  )
}

export function OutputDialog({ mode, design, onClose }: OutputProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const headingId = useId()

  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={headingId}
      onCancel={onClose}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className={styles.content}>
        <header>
          <h2 id={headingId}>
            {mode === 'export' ? 'Export image' : 'Social preview'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close dialog">
            <X size={18} />
          </button>
        </header>
        {mode === 'export' ? (
          <ExportImage design={design} />
        ) : (
          <SocialPreview design={design} />
        )}
      </div>
    </dialog>
  )
}
