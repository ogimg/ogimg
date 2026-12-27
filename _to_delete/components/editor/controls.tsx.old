import { ChevronDown, Upload } from 'lucide-react'
import type { ReactNode } from 'react'
import styles from './editor.module.css'

type ChoiceProps<T extends string> = {
  label: string
  value: T
  options: readonly { value: T; label: string; icon?: ReactNode }[]
  onChange: (value: T) => void
}

export function Choices<T extends string>({
  label,
  value,
  options,
  onChange,
}: ChoiceProps<T>) {
  return (
    <fieldset className={styles.choices} aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          title={option.label}
          aria-label={option.label}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.icon ?? option.label}
        </button>
      ))}
    </fieldset>
  )
}

export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: ChoiceProps<T>) {
  return (
    <div className={styles.select}>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown size={14} />
    </div>
  )
}

export function ColorField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (color: string) => void
}) {
  return (
    <div className={styles.row}>
      {label}
      <div className={styles.color}>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
        />
        <input
          key={value}
          type="text"
          aria-label={`${label} hex`}
          defaultValue={value.toUpperCase()}
          maxLength={7}
          spellCheck={false}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
            if (e.key === 'Escape') {
              e.currentTarget.value = value.toUpperCase()
              e.currentTarget.blur()
            }
          }}
          onBlur={(e) => {
            const hex = e.target.value.trim().replace(/^#/, '')
            if (/^[a-f\d]{6}$/i.test(hex)) onChange(`#${hex.toLowerCase()}`)
            else e.target.value = value.toUpperCase()
          }}
        />
      </div>
    </div>
  )
}

export function Slider({
  label,
  value,
  min = 0,
  max = 100,
  unit = '',
  onChange,
}: {
  label: string
  value: number
  min?: number
  max?: number
  unit?: string
  onChange: (value: number) => void
}) {
  return (
    <label className={styles.slider}>
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        style={{
          backgroundSize: `${((value - min) / (max - min)) * 100}% 100%`,
        }}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <span>
        {Math.round(value)}
        {unit}
      </span>
    </label>
  )
}

export type Asset = 'wallpaper' | 'screenshot' | 'logo'

export function UploadField({
  label,
  onFile,
}: {
  label: string
  onFile: (file: File) => void
}) {
  return (
    <label className={styles.upload}>
      <Upload size={16} />
      {label}
      <input
        type="file"
        className="sr-only"
        accept="image/png,image/jpeg,image/webp,image/svg+xml,image/avif"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (file) onFile(file)
        }}
      />
    </label>
  )
}
