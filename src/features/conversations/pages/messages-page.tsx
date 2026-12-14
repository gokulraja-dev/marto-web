import { Link, useParams } from 'react-router-dom'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/cn'
import { useDocumentTitle } from '@/lib/use-document-title'
import { ConversationList } from '../components/conversation-list'
import { Thread } from '../components/thread'

/** The URL segment must be a positive integer; anything else can't be an order id. */
function readOrderId(value: string | undefined) {
  return value !== undefined && /^[1-9]\d{0,9}$/.test(value) ? Number(value) : undefined
}

/**
 * Buyer and seller messaging (see router). Wide screens show the list beside the open thread;
 * on small screens `/account/messages` is the list and `/account/messages/:orderId` the thread.
 */
export function MessagesPage() {
  useDocumentTitle('Messages')
  const { orderId: param } = useParams()
  const orderId = readOrderId(param)
  const threadOpen = param !== undefined

  return (
    <Container className="py-6 sm:py-10">
      <h1
        className={cn(
          'mb-5 text-3xl font-semibold text-forest sm:text-4xl',
          threadOpen && 'hidden lg:block',
        )}
      >
        Messages
      </h1>
      <div className="grid overflow-hidden rounded-2xl border border-line bg-white shadow-card lg:h-[calc(100dvh-13rem)] lg:min-h-[32rem] lg:grid-cols-[22rem_1fr]">
        <aside
          aria-label="Conversation list"
          className={cn(
            'min-h-0 overflow-y-auto border-line lg:border-r',
            threadOpen && 'hidden lg:block',
          )}
        >
          <ConversationList activeOrderId={orderId} />
        </aside>
        <section
          aria-label="Conversation"
          className={cn(
            'h-[calc(100dvh-9rem)] min-h-[26rem] min-w-0 lg:h-auto',
            !threadOpen && 'hidden lg:block',
          )}
        >
          {orderId !== undefined ? (
            <Thread key={orderId} orderId={orderId} />
          ) : threadOpen ? (
            <div className="p-6">
              <EmptyState title="Conversation not found">
                That isn’t a valid order.
                <div>
                  <Link
                    to="/account/messages"
                    className="mt-3 inline-block font-medium text-forest underline"
                  >
                    Back to messages
                  </Link>
                </div>
              </EmptyState>
            </div>
          ) : (
            <div className="grid h-full place-items-center p-6 text-center">
              <p className="text-ink-muted">Select a conversation to read and reply.</p>
            </div>
          )}
        </section>
      </div>
    </Container>
  )
}
