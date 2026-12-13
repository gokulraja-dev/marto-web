import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'

const schema = z.object({ search: z.string().trim().max(100) })
type Values = z.infer<typeof schema>

interface Props {
  defaultValue?: string
  onSearch: (term: string) => void
}

export function SearchForm({ defaultValue = '', onSearch }: Props) {
  const { register, handleSubmit } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { search: defaultValue },
  })

  return (
    <form
      role="search"
      onSubmit={handleSubmit(({ search }) => onSearch(search))}
      className="flex border border-forest bg-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-forest"
    >
      <label htmlFor="hero-search" className="sr-only">
        Search products
      </label>
      <Search aria-hidden className="my-auto ml-4 size-5 shrink-0 text-ink-muted" />
      <input
        id="hero-search"
        type="search"
        placeholder="Search rice, butter, spices…"
        autoComplete="off"
        className="h-14 min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-ink-muted/70"
        {...register('search')}
      />
      <Button type="submit" size="lg" className="h-auto rounded-none px-5 sm:px-8">
        Search
      </Button>
    </form>
  )
}
