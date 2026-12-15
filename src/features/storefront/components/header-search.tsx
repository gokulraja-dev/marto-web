import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { SearchField } from '@/components/ui/search-field'
import { cn } from '@/lib/cn'

/** Site-wide product search: submits to the homepage results (`/?search=…#products`). */
export function HeaderSearch({ id, className }: { id: string; className?: string }) {
  const [params] = useSearchParams()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const current = pathname === '/' ? (params.get('search') ?? '') : ''
  const [value, setValue] = useState(current)
  const [lastCurrent, setLastCurrent] = useState(current)
  if (current !== lastCurrent) {
    setLastCurrent(current)
    setValue(current)
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const term = value.trim().slice(0, 100)
    const next = new URLSearchParams(pathname === '/' ? params : undefined)
    if (term) next.set('search', term)
    else next.delete('search')
    const qs = next.toString()
    navigate({ pathname: '/', search: qs ? `?${qs}` : '', hash: '#products' })
  }

  return (
    <form role="search" onSubmit={onSubmit} className={cn('w-full', className)}>
      <SearchField
        id={id}
        label="Search products"
        placeholder="Search products, e.g. basmati rice"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onClear={() => setValue('')}
        className="[&_input]:rounded-full [&_input]:bg-paper/90"
      />
    </form>
  )
}
