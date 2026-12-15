import { Link, useParams } from 'react-router-dom'
import { MessagesSquare } from 'lucide-react'
import { SpotIllustration } from '@/components/illustrations/spot-illustration'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/cn'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useAuthStore } from '@/stores/auth-store'
import { ConversationList } from '../components/conversation-list'
import { Thread } from '../components/thread'
import { BuyerSkinContext } from '../skin'

/** The URL segment must be a positive integer; anything else can't be an order id. */
function readOrderId(value: string | undefined) {
  return value !== undefined && /^[1-9]\d{0,9}$/.test(value) ? Number(value) : undefined
}

function InvalidThread() {
  return (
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
  )
}

/**
 * Buyer and seller messaging (see router). Wide screens show the list beside the open thread;
 * on small screens `/account/messages` is the list and `/account/messages/:orderId` the thread.
 * Buyers get the redesigned frame; sellers keep theirs (same behaviour, see `skin.ts`).
 */
export function MessagesPage() {
  useDocumentTitle('Messages')
  const { orderId: param } = useParams()
  const orderId = readOrderId(param)
  const threadOpen = param !== undefined
  const buyer = useAuthStore((s) => s.user?.role === 'BUYER')

  const thread =
    orderId !== undefined ? (
      <Thread key={orderId} orderId={orderId} />
    ) : threadOpen ? (
      <InvalidThread />
    ) : null

  if (!buyer) {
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
            {thread ?? (
              <div className="grid h-full place-items-center p-6 text-center">
                <p className="text-ink-muted">Select a conversation to read and reply.</p>
              </div>
            )}
          </section>
        </div>
      </Container>
    )
  }

  return (
    <BuyerSkinContext.Provider value={true}>
      <Container className="py-6">
        <div
          className={cn(
            'mb-4 items-end justify-between gap-4',
            threadOpen ? 'hidden lg:flex' : 'flex',
          )}
        >
          <div>
            <p className="eyebrow">Your account</p>
            <h1 className="mt-1 text-headline font-semibold text-forest">Messages</h1>
            <p className="mt-1 text-sm text-ink-muted">
              One conversation per order, directly with the seller.
            </p>
          </div>
        </div>
        <div className="grid overflow-hidden rounded-[2rem] bg-paper shadow-lift ring-1 ring-line lg:h-[calc(100dvh-20rem)] lg:min-h-[30rem] lg:grid-cols-[23rem_1fr] xl:grid-cols-[26rem_1fr]">
          <aside
            aria-label="Conversation list"
            className={cn(
              'min-h-0 overflow-y-auto bg-mist/50 lg:border-r lg:border-line',
              threadOpen && 'hidden lg:block',
            )}
          >
            <ConversationList activeOrderId={orderId} />
          </aside>
          <section
            aria-label="Conversation"
            className={cn(
              'h-[calc(100dvh-14rem)] min-h-[24rem] min-w-0 lg:h-auto',
              !threadOpen && 'hidden lg:block',
            )}
          >
            {thread ?? (
              <div className="grid h-full place-items-center bg-canvas p-8 text-center">
                <div>
                  <SpotIllustration name="chat" className="mx-auto size-32" />
                  <p className="mt-4 text-title font-semibold text-forest">Pick a conversation</p>
                  <p className="mx-auto mt-1 max-w-xs text-sm text-ink-muted">
                    Choose an order on the left to read and reply. Every order you place opens its
                    own conversation.
                  </p>
                  <Link
                    to="/account/orders"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:underline"
                  >
                    <MessagesSquare aria-hidden className="size-4" /> Message from an order
                  </Link>
                </div>
              </div>
            )}
          </section>
        </div>
      </Container>
    </BuyerSkinContext.Provider>
  )
}
