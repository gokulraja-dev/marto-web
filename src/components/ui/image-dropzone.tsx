import { useId, useState, type DragEvent } from 'react'
import { ImagePlus, Loader2 } from 'lucide-react'
import { cn } from '@/lib/cn'

interface Props {
  /** Receives the chosen or dropped files. Validation stays with the caller (`checkImageFiles`). */
  onFiles: (files: File[]) => void
  accept: string
  multiple?: boolean
  disabled?: boolean
  busy?: boolean
  label?: string
  hint?: string
  className?: string
}

/** Click, keyboard (the input stays focusable) or drag-and-drop image picker. */
export function ImageDropzone({
  onFiles,
  accept,
  multiple,
  disabled,
  busy,
  label = 'Upload images',
  hint,
  className,
}: Props) {
  const id = useId()
  const [over, setOver] = useState(false)
  const off = disabled || busy

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setOver(false)
    if (off) return
    const files = Array.from(e.dataTransfer.files)
    if (files.length) onFiles(multiple ? files : files.slice(0, 1))
  }

  return (
    <label
      htmlFor={id}
      onDragOver={(e) => {
        e.preventDefault()
        if (!off) setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      className={cn(
        'group relative flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition',
        'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-forest',
        over
          ? 'border-forest bg-lime-200/60'
          : 'border-line-strong bg-mist/60 hover:border-forest/50 hover:bg-sage/40',
        off && 'cursor-not-allowed opacity-60',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          'grid size-12 place-items-center rounded-2xl shadow-card transition',
          over ? 'bg-forest text-lime' : 'bg-paper text-forest group-hover:-translate-y-0.5',
        )}
      >
        {busy ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
      </span>
      <span>
        <span className="block text-sm font-medium text-forest">
          {busy ? 'Uploading…' : over ? 'Drop to upload' : label}
        </span>
        <span className="mt-1 block text-xs text-ink-muted">
          {hint ?? 'Drag and drop, or click to choose'}
        </span>
      </span>
      <input
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={off}
        className="sr-only"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? [])
          e.target.value = ''
          if (files.length) onFiles(files)
        }}
      />
    </label>
  )
}
