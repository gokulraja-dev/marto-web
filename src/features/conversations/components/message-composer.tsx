import { useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { getErrorMessage, getErrorStatus } from '@/lib/errors'
import { MESSAGE_MAX, charCount, messageSchema, type MessageValues } from '../schemas'
import { useBuyerSkin } from '../skin'

/** Show the counter once the message is close to the limit. */
const COUNTER_FROM = 1800

interface Props {
  /** Resolves when the message was sent; rejects with the request error. */
  onSend: (message: string) => Promise<unknown>
}

function describeSendError(error: unknown) {
  if (getErrorStatus(error) === 404) return 'This conversation could not be found.'
  if (getErrorStatus(error) === 500)
    return 'The message couldn’t be sent because of a server problem. Your text is still here; try again.'
  return getErrorMessage(error, 'The message couldn’t be sent. Your text is still here; try again.')
}

export function MessageComposer({ onSend }: Props) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<MessageValues>({
    resolver: zodResolver(messageSchema),
    defaultValues: { message: '' },
  })
  const buyer = useBuyerSkin()
  const [sendError, setSendError] = useState<string>()
  const [pending, setPending] = useState(false)
  // Synchronous guard: Enter-repeat or a double click can submit twice before `pending` renders.
  const inFlight = useRef(false)

  const draft = useWatch({ control, name: 'message' })
  const count = charCount(draft)
  const field = register('message')

  async function submit(values: MessageValues) {
    if (inFlight.current) return
    inFlight.current = true
    setPending(true)
    setSendError(undefined)
    try {
      await onSend(values.message) // already trimmed by the schema
      reset({ message: '' }) // cleared only after a successful send
    } catch (error) {
      setSendError(describeSendError(error)) // the draft stays; no automatic retry
    } finally {
      inFlight.current = false
      setPending(false)
    }
  }

  const error = errors.message?.message ?? sendError

  return (
    <form
      onSubmit={(e) => void handleSubmit(submit)(e)}
      noValidate
      className={cn('border-t border-line p-3 sm:p-4', buyer ? 'bg-paper' : 'bg-white')}
    >
      {error && (
        <p role="alert" className="mb-2 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex items-end gap-3">
        <div className="min-w-0 flex-1">
          <label htmlFor="message-input" className="sr-only">
            Message
          </label>
          <textarea
            id="message-input"
            rows={1}
            placeholder="Write a message…"
            aria-invalid={error ? true : undefined}
            readOnly={pending}
            {...field}
            onKeyDown={(e) => {
              // Enter sends, Shift+Enter adds a line. Ignore Enter while an IME is composing.
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                void handleSubmit(submit)()
              }
            }}
            className={cn(
              'field max-h-40 min-h-12 w-full resize-none px-4 py-3 text-base [field-sizing:content]',
              error && 'border-danger hover:border-danger focus:border-danger focus:ring-danger/10',
            )}
          />
          {count >= COUNTER_FROM && (
            <p
              className={cn(
                'mt-1 text-right font-mono text-[11px]',
                count > MESSAGE_MAX ? 'text-danger' : 'text-ink-muted',
              )}
            >
              {count}/{MESSAGE_MAX}
            </p>
          )}
        </div>
        <Button type="submit" variant="primary" disabled={pending} className="h-12 shrink-0">
          {pending ? (
            <Loader2 aria-hidden className="size-4 animate-spin" />
          ) : (
            <Send aria-hidden className="size-4" />
          )}
          <span className="hidden sm:inline">Send</span>
          <span className="sr-only sm:hidden">Send message</span>
        </Button>
      </div>
      <p className="mt-2 hidden text-[11px] text-ink-muted sm:block">
        Enter to send · Shift+Enter for a new line
      </p>
    </form>
  )
}
