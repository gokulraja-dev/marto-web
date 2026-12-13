import { useEffect } from 'react'

export function useDocumentTitle(title: string | undefined) {
  useEffect(() => {
    if (title) document.title = `${title} — Marto`
    return () => {
      document.title = 'Marto — Buy and sell, beautifully'
    }
  }, [title])
}
