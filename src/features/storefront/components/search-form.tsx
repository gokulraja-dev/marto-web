import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRight, Search } from 'lucide-react'

const schema = z.object({ search: z.string().trim().max(100) })
type Values = z.infer<typeof schema>

interface Props {
  defaultValue?: string
  onSearch: (term: string) => void
  id?: string
  placeholder?: string
}

/** Large hero search. Submits the trimmed term (empty clears the search). */
export function SearchForm({
  defaultValue = '',
  onSearch,
  id = 'hero-search',
  placeholder = 'Search rice, butter, spices…',
}: Props) {
  const { register, handleSubmit } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { search: defaultValue },
  })

  return (
    <form
      role="search"
      onSubmit={handleSubmit(({ search }) => onSearch(search))}
      className="group flex items-center gap-2 rounded-2xl bg-paper p-2 shadow-lift ring-1 ring-line transition focus-within:ring-2 focus-within:ring-forest"
    >
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <Search aria-hidden className="ml-3 size-5 shrink-0 text-ink-subtle" />
      <input
        id={id}
        type="search"
        placeholder={placeholder}
        autoComplete="off"
        className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-muted/70 [&::-webkit-search-cancel-button]:appearance-none"
        {...register('search')}
      />
      <button
        type="submit"
        className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-forest px-4 text-sm font-medium text-ivory transition hover:bg-forest-700 sm:px-6"
      >
        <span className="hidden sm:inline">Search</span>
        <ArrowRight aria-hidden className="size-4 sm:hidden" />
        <span className="sr-only sm:hidden">Search</span>
      </button>
    </form>
  )
}
