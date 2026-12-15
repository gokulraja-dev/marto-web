import { useState } from 'react'
import { cn } from '@/lib/cn'
import { mediaUrl } from '@/lib/config'

interface Props {
  name: string
  src?: string | null
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  shape?: 'circle' | 'square'
  tone?: 'forest' | 'lime' | 'sage'
  className?: string
}

const sizes = {
  xs: 'size-7 text-[11px]',
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-12 text-base',
  xl: 'size-16 text-xl',
}
const tones = {
  forest: 'bg-forest text-lime',
  lime: 'bg-lime text-forest',
  sage: 'bg-sage text-forest',
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return (
    ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() ||
    '?'
  )
}

/** Person or store mark: the uploaded image when there is one, otherwise initials. */
export function Avatar({
  name,
  src,
  size = 'md',
  shape = 'circle',
  tone = 'forest',
  className,
}: Props) {
  const url = mediaUrl(src)
  const [failed, setFailed] = useState<string>()
  const radius = shape === 'circle' ? 'rounded-full' : 'rounded-[28%]'
  return (
    <span
      aria-hidden
      className={cn(
        'relative inline-grid shrink-0 place-items-center overflow-hidden font-semibold',
        sizes[size],
        radius,
        tones[tone],
        className,
      )}
    >
      {url && failed !== url ? (
        <img
          src={url}
          alt=""
          onError={() => setFailed(url)}
          className="size-full bg-paper object-cover"
        />
      ) : (
        initials(name)
      )}
    </span>
  )
}
