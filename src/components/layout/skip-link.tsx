/** First focusable element of every shell. */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[80] focus:rounded-lg focus:bg-forest focus:px-4 focus:py-2 focus:text-ivory focus:shadow-pop"
    >
      Skip to content
    </a>
  )
}
