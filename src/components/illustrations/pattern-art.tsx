import { cn } from '@/lib/cn'

/** Stable small hash so the same seed (domain name, seller slug) always draws the same art. */
function hash(seed: string) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return h >>> 0
}

const SCHEMES = [
  { bg: 'var(--color-forest)', fg: 'var(--color-lime)', mid: 'var(--color-forest-600)' },
  { bg: 'var(--color-sage)', fg: 'var(--color-forest)', mid: 'var(--color-sage-200)' },
  { bg: 'var(--color-lime-200)', fg: 'var(--color-forest)', mid: 'var(--color-lime)' },
  { bg: 'var(--color-forest-800)', fg: 'var(--color-sage)', mid: 'var(--color-forest-700)' },
  { bg: 'var(--color-ivory)', fg: 'var(--color-forest)', mid: 'var(--color-sage)' },
]

interface Props {
  seed: string
  className?: string
  /** Force a colour scheme index (0–4); otherwise derived from the seed. */
  scheme?: number
}

/**
 * Original generative artwork for imagery the API does not have (domains without a photo,
 * seller covers). Five compositions × five brand colour schemes, chosen deterministically.
 */
export function PatternArt({ seed, className, scheme }: Props) {
  const h = hash(seed)
  const c = SCHEMES[(scheme ?? h) % SCHEMES.length]
  const kind = (h >>> 3) % 5
  const rot = ((h >>> 7) % 4) * 90

  return (
    <svg
      aria-hidden
      viewBox="0 0 200 200"
      preserveAspectRatio="xMidYMid slice"
      className={cn('block size-full', className)}
    >
      <rect width="200" height="200" fill={c.bg} />
      <g transform={`rotate(${rot} 100 100)`}>
        {kind === 0 && (
          // Concentric arcs from a corner.
          <g fill="none" stroke={c.fg} strokeWidth="10">
            {[40, 75, 110, 145, 180].map((r, i) => (
              <circle key={r} cx="0" cy="200" r={r} opacity={0.9 - i * 0.14} />
            ))}
          </g>
        )}
        {kind === 1 && (
          // Rolling hills.
          <g>
            <path d="M0 120 Q50 80 100 120 T200 120 V200 H0Z" fill={c.mid} />
            <path d="M0 150 Q50 115 100 150 T200 150 V200 H0Z" fill={c.fg} opacity="0.85" />
            <circle cx="150" cy="55" r="22" fill={c.fg} />
          </g>
        )}
        {kind === 2 && (
          // Dot field with one large dot.
          <g fill={c.fg}>
            {Array.from({ length: 64 }, (_, i) => (
              <circle
                key={i}
                cx={12 + (i % 8) * 25}
                cy={12 + Math.floor(i / 8) * 25}
                r="3"
                opacity="0.35"
              />
            ))}
            <circle cx="135" cy="70" r="42" fill={c.mid} />
            <circle cx="135" cy="70" r="20" />
          </g>
        )}
        {kind === 3 && (
          // Diagonal bands.
          <g>
            {[0, 1, 2, 3].map((i) => (
              <rect
                key={i}
                x={-60 + i * 70}
                y="-40"
                width="32"
                height="300"
                transform="rotate(35 100 100)"
                fill={i % 2 ? c.mid : c.fg}
                opacity={i % 2 ? 1 : 0.8}
              />
            ))}
          </g>
        )}
        {kind === 4 && (
          // Stacked pill blocks.
          <g>
            <rect x="24" y="30" width="110" height="44" rx="22" fill={c.fg} />
            <rect x="66" y="88" width="120" height="44" rx="22" fill={c.mid} />
            <rect x="12" y="146" width="96" height="44" rx="22" fill={c.fg} opacity="0.6" />
            <circle cx="170" cy="52" r="14" fill={c.mid} />
          </g>
        )}
      </g>
    </svg>
  )
}
