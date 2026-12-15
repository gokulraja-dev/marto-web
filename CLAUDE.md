# Marto Web

Frontend for **Marto**, a buyer–seller marketplace. Sellers list products; buyers discover them and place orders. Buyers and sellers talk through the platform, but **payments and commercial negotiation happen outside it**. Roles: `BUYER`, `SELLER`, `ADMIN` (one role per account).

The backend is a separate FastAPI app. This repo only consumes it.

## Commands

- `npm run dev` — Vite dev server
- `npm run typecheck` — `tsc -b --noEmit` (must pass)
- `npm run lint` — ESLint (must pass)
- `npm run build` — typecheck + production build
- Copy `.env.example` to `.env`. In dev the browser calls `/api/*` on the Vite server, which proxies to FastAPI (`VITE_DEV_API_TARGET`, default `http://localhost:8000`) because the API sends no CORS headers. Image paths from the API (`/media/...`) go through `mediaUrl()` in `lib/config.ts`.
- API contract: backend repo is `../marto-ecommerce/marto-api`; generate the spec with `app.openapi()`. Feature `types.ts` files mirror those schemas by hand — keep them in sync.

## Stack

React 19, TypeScript (strict), Vite, Tailwind CSS v4 (CSS-first config), React Router, TanStack Query, Zustand, Axios, React Hook Form + Zod, Lucide React, Motion (`motion/react`). Fonts: Geist Variable / Geist Mono Variable via Fontsource.

## Folder structure

```
src/
  app/            providers, router, layouts (root now; seller/admin layouts later)
  components/
    ui/           design-system primitives (Button, Container, Logo, ...)
    layout/       shell pieces (SiteHeader, SiteFooter)
  features/<domain>/   auth, storefront, products, cart, orders,
                       conversations, notifications, seller, admin
    api/          request functions + query hooks for that domain
    components/   UI used only by that domain
    pages/        route-level components
  lib/            api-client, query-client, cn
  stores/         Zustand stores (client state only)
  styles/         index.css — Tailwind import + design tokens
  types/          cross-feature types (e.g. Role)
```

## Architectural rules

1. **Never invent backend endpoints or response shapes.** Only call APIs the user has documented or that exist in the backend's OpenAPI spec. If unknown, ask. Types marked "provisional" must be reconciled with the real contract.
2. **No fake functionality.** No mock data presented as real, no dead buttons that pretend to work. Placeholder UI must be clearly placeholder and only link to routes that exist.
3. Features own their code. A feature may import from `components/`, `lib/`, `stores/`, `types/`. It may use another feature only through that feature's `index.ts` public API (e.g. storefront uses `ProductCard` from `@/features/products`) — **never its internal files**. Generic UI moves up to `components/` or `lib/`.
4. **Server state lives in TanStack Query; Zustand is for client state only** (session, UI prefs, cart draft if the API has no cart). Don't copy query data into stores.
5. Components never call Axios directly. Use `apiClient` from `lib/api-client.ts` inside a feature's `api/` module and expose query/mutation hooks.
6. Forms: React Hook Form + Zod schema (`zodResolver`). Validate with Zod at the form boundary.
7. Role-based access uses the `RequireRole` layout-route guard from `features/auth`; it is UX only, the backend remains the source of truth for authorization. Buyer-only pages go inside `<RequireRole roles={['BUYER']} />` in `app/router.tsx`.
8. Use the `@/` alias for imports from `src/`. Named exports; one component per file; files are kebab-case.
9. Keep abstractions minimal. No generic wrapper components until three real uses exist.

## Design system

Tokens live in `src/styles/index.css` under `@theme`; use the Tailwind utilities they generate, never raw hex in components.

| Token               | Value     | Use                                                       |
| ------------------- | --------- | --------------------------------------------------------- |
| `forest`            | `#173D32` | primary: text on light, buttons, footer                   |
| `lime`              | `#D8F078` | accent: highlights, primary CTA on dark/ivory — sparingly |
| `ivory`             | `#F7F6F0` | page background                                           |
| `charcoal`          | `#202522` | body text                                                 |
| `sage`              | `#E5EDE5` | secondary surfaces, hover states                          |
| `ink-muted`, `line` | neutrals  | secondary text, hairline borders                          |

- Typography: `font-sans` (Geist) default; `font-mono` for IDs, prices tables, order numbers, labels. Use `text-display` for hero headlines.
- Polished marketplace feel: strong type hierarchy, generous whitespace, soft forest-tinted shadows (`shadow-card`/`shadow-lift`/`shadow-pop`) with 1px `line` borders. Radius scale: controls `rounded-lg` (8-12px), cards `rounded-2xl` (via the `surface`, `surface-interactive`, `surface-muted` utilities), hero panels up to `rounded-[2rem]`, badges `rounded-full`. Form controls use the `field` utility. Never hand-roll card/input chrome; use these utilities (defined in `styles/index.css`).
- Product imagery is the hero: consistent aspect ratios (e.g. 4:5), `object-cover`, reserve space to prevent layout shift, always meaningful `alt`.
- Motion: subtle (fade/translate, hover transitions ≤ 200–600 ms). Respect `prefers-reduced-motion` (global rule exists).
- Avoid: heavy gradients, glassmorphism beyond the translucent sticky headers, stacked heavy shadows, excess animation.
- Accessibility: semantic elements, visible focus (global `:focus-visible`), labelled icon buttons, 4.5:1 contrast (note: lime text on ivory fails — put forest on lime, never lime on ivory), keyboard-operable menus.
- Responsive: mobile-first; verify mobile, tablet, desktop.

## Conventions

- TypeScript strict; no `any`. Prefer `type`/`interface` colocated with the feature.
- Prettier: no semicolons, single quotes, 100 cols.
- Keep components small and readable; prefer composition over configuration props.

## Data & UX conventions

- Prices are bare numbers from the API; `formatPrice` assumes INR until the backend provides a currency. `price: null` renders "Price on request".
- Images are optional in the API. Always render through `components/ui/photo.tsx` so missing/broken images show a designed fallback instead of a gap.
- Storefront homepage filters live in URL params (`search`, `domain`, `category`, `seller`).
- Routes: `/`, `/products/:productId`, `/sellers/:slug`, `/login`, `/register`, and buyer-only `/account`, `/account/addresses`, `/account/notifications`, `/account/orders`, `/account/orders/:orderId`, `/account/messages[/:orderId]` (buyer + seller), `/cart`, `/checkout`, `/orders/confirmation`. Links to detail pages pass `state: { from: pathname + search }` (see `lib/use-back-link.ts`) so `BackLink` returns to the filtered list.
- The seller storefront schema (`GET /storefront/{slug}`) has no seller id and its products lack category/seller fields; map them to `ProductSummary` for `ProductCard`. A product's seller slug is not in the product response — resolve it from `useSellers()` by `seller_id`.
- Treat 404 as "not found" (`isNotFound`), anything else as a retryable error.

## Authentication (features/auth)

- Contract: `POST /user` (role always `BUYER`), `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`. Login returns only `{access_token}`; the role comes from `/auth/me`.
- **Access token lives in memory only** (`stores/auth-store.ts`). Never put it in localStorage/sessionStorage. The refresh token is an HttpOnly cookie the frontend can't read.
- `installSessionInterceptors()` (called in `main.tsx`) adds the Bearer header and refreshes on 401: one shared in-flight refresh, each request retried at most once, never for `/auth/login|refresh|logout`, never on 403. A failed refresh ends the session.
- Startup: `SessionBootstrap` runs `restoreSession()` (refresh → `/auth/me`). Status is `initializing` until it finishes; guards and the header must handle all three statuses.
- The backend scopes the cookie to `Path=/auth`; the Vite dev proxy rewrites it to `/api/auth` (`cookiePathRewrite`). Production needs the app and API on the same site, plus CORS with credentials on the API.
- Logout: `endSession({ byUser: true })` clears the store and the query cache. No server-side revocation exists.

## Cart (features/cart)

- Contract: `GET /cart`, `POST /cart/items` (ADDS to the existing line's quantity), `PATCH /cart/items/{id}` (sets the exact quantity), `DELETE /cart/items/{id}`, `DELETE /cart`. All BUYER-only; there is no guest cart.
- Server state lives under the query key `['cart']`; every cart mutation invalidates it (also on error). `useCart()` only fetches for a signed-in BUYER.
- Add to cart exists only on the product page (`AddToCart`); no quick-add on product cards. Quantity starts at the product's minimum order quantity; decimals are allowed.
- Client validation (`quantity.ts`) mirrors the backend minimum/stock rules, but the backend stays authoritative: its `detail` messages are shown as-is via `getErrorMessage`.
- `null` unit_price/line_total/subtotal/total_amount means "Price on request": never compute or invent prices.
- Guard against double submits with a synchronous ref as well as `isPending` (a disabled focused input fires `blur`, which re-commits the same value).

## Addresses (features/addresses)

- Buyer-only route `/account/addresses` (inside `RequireRole`), linked from `/account`. Inline add/edit form, no modal.
- Query key `['addresses']`; every mutation invalidates it in `onSettled` (also on error, so stale 404s resync).
- Mutation `onSuccess`/`onError` are passed at hook level (`useAddressMutation`) so notices still fire after the card unmounts (e.g. delete). Per-call `mutate(…, {onSuccess})` callbacks do not.
- Cards/forms use a synchronous `useRef` in-flight guard (reset in both success and error) against double clicks.
- The backend never auto-promotes a default (deleting the default leaves none) and ignores `is_default` in POST/PATCH: the UI shows a "No default address" hint and an explicit "Make default" action.
- Text fields are trimmed; blank optional fields (`address_line_2`, `landmark`) are sent as `null`. Phone: digits, optional `+`, spaces, `-`, `()`, 7–20 chars. Country is prefilled `India` but never hardcoded in the schema.
- 422 array errors map to fields via `getFieldErrors` (`lib/errors.ts`); other errors go to the form-level message.

## Checkout (features/checkout)

- Buyer-only routes `/checkout` and `/orders/confirmation` (inside `RequireRole`). Entry point: "Proceed to checkout" in the cart summary.
- `POST /orders/checkout` takes only `{address_id, notes}`; the backend orders whatever is in the buyer's cart. Before sending, the page refetches the cart and refuses to submit if it differs from what was reviewed (other-tab edits).
- Address and cart data are reused through `@/features/addresses` (`useAddresses`) and `@/features/cart` (`useCart`, `CART_KEY`). No address form is embedded.
- Submission: synchronous `useRef` in-flight guard; never auto-retried. 503 (`Retry-After`) allows a deliberate manual retry; a response-less failure means the outcome is uncertain, so submit stays disabled until the buyer checks the cart.
- Error mapping lives in `features/checkout/errors.ts` (404 address, 409 stale-cart vs `Inventory for …`, 400 shows backend detail, 503, uncertain). 409s are told apart by message text.
- The cart is refetched after every outcome and never cleared locally. There is no orders query yet, so nothing else is invalidated.
- The confirmation page renders from router state only (`{orders, sellerNames}`); seller names are captured from the cart at submit time because the response has only `seller_id`. Missing/invalid state redirects to `/cart`; missing names show a neutral fallback.
- The confirmation page links each order to its details page; messaging is reached from there (see Conversations).

## Orders (features/orders)

- Buyer-only routes `/account/orders` (list) and `/account/orders/:orderId` (detail), linked from `/account` and from each order on the checkout confirmation page.
- Contract: `GET /orders/buyer?page&limit` (`items,total,page,limit,total_pages`, newest first, limit default 20), `GET /orders/{id}` (404 if not the buyer's), `PATCH /orders/buyer/{id}/cancel` (REQUESTED/ACCEPTED), `PATCH /orders/buyer/{id}/confirm-receipt` (DELIVERED). No status history, search or filters exist; none are faked.
- Order types live in `types/order.ts` (shared with checkout). Query keys: `['orders','list',{page,limit}]`, `['orders','detail',id]`; every cancel/confirm mutation invalidates `ORDERS_KEY` in `onSettled` (also on error, so a lost race shows the real status). Checkout also invalidates it. Nothing is changed optimistically.
- The page number lives in `?page=`; anything not a positive integer is treated as page 1, a page past the end shows a "last page" link.
- Seller names: the order has only `seller_id`, so `useSellers()` (storefront public API) is matched by id. Discovery lists only active sellers with an active product, so a missing seller shows the neutral "Seller".
- The detail page shows the order's own delivery snapshot (never the address book). `null` prices/totals render "Price on request".
- Cancel / confirm-receipt use the inline confirm-group pattern (no modal component exists) with a synchronous `useRef` in-flight guard. 400/409 show the backend `detail`; 404 and 503 get fixed copy (`errors.ts`).
- Dates: use `lib/date.ts`. List/detail timestamps have no timezone suffix but are UTC; `parseApiDate` appends `Z` when missing. Never call `new Date(value)` on an API timestamp directly.
- Messaging is linked from the order detail page ("Message seller", `/account/messages/:orderId`).
- `useOrder` works for BUYER and SELLER (the backend enforces ownership); `useBuyerOrders` stays buyer-only; `useSellerOrders` (`GET /orders/seller`) is SELLER-only. These, `useSellerNames` and `OrderStatusBadge` are exported for other features.

## Conversations (features/conversations)

- Routes `/account/messages` (list) and `/account/messages/:orderId` (thread) inside `<RequireRole roles={['BUYER','SELLER']} />`; ADMIN is turned away by the guard. Wide screens show list + thread; on mobile the list and the thread are separate screens (back link in the thread header). `:orderId` must be a positive integer or no request is made.
- Contract: `GET /conversations` (bare array, ids only: no names, preview, unread count or order status), `GET /conversations/{order_id}/messages?skip&limit` (oldest first, limit ≤ 100, does NOT mark read), `POST …/messages` `{message}` (1–2000), `PATCH …/read` (marks only the OTHER participant's messages read). Conversations exist from checkout, one per order.
- Identity: a message is mine when `message.sender_id === user.id` (`useAuthStore`). `conversation.buyer_id` is a user id but **`seller_id` is a sellers-table id**: never compare it with `user.id`; use `user.role` for which side I am.
- History (`history.ts`): the thread is one cached array under `['conversations','messages',orderId]`. The first fetch pages sequentially (`skip=0,100,200…`, limit 100) until a short page; every poll re-reads `skip=max(0, loaded−50)` (+ following pages) and merges by id, so new messages and recent read states arrive without re-downloading everything. Limitation: read-state changes to messages older than that tail are not refreshed until a reload. No total/cursor is invented.
- Polling: thread 10 s, list 30 s, with `refetchOnWindowFocus: true` (the global default is off). TanStack pauses intervals while the tab is hidden. A 404 stops polling.
- Read state: when the tab is visible and there are incoming unread messages (`!is_read && sender_id !== user.id`) not yet offered, one `PATCH /read` is sent (never two at once, never for the same ids twice); on success only those ids are marked read locally. For my own messages `is_read` means "the other person read it": "Seen" goes under my latest read message. Message read state and notifications are independent: nothing here touches notifications.
- Labels: the buyer sees the seller's name (order → `seller_id` → discovery, else "Seller"); the seller sees "Buyer" (no buyer name exists; `delivery_full_name` is the recipient, not the buyer). The list gets order number/status from the buyer's/seller's first 100 orders, falling back to "Order #id". Sellers get plain-text order numbers (no seller order page exists).
- Composer: React Hook Form + Zod (trimmed, 1–2000 code points); Enter sends, Shift+Enter newline; sync in-flight ref; the draft is kept on failure and there is no automatic retry. No optimistic messages.
- The backend allows messages on rejected/cancelled/completed orders; the UI only shows a notice and keeps the composer enabled.

## Admin portal (`/admin`)

- Guarded by `RequireRole roles={['ADMIN']}`; shell is `app/layouts/admin-layout.tsx` (dark sidebar, breadcrumb header driven by route `handle: { title, crumbs }`). `homePathFor('ADMIN')` is `/admin`.
- Only admin-authorised backend endpoints are used: `/domains` (list, get, create, PATCH incl. `is_active`, images upload/list/delete/set-primary) plus the public `/discovery/products` and `/discovery/sellers` for marketplace totals. There is no user/seller/order admin API, no domain delete, and no admin profile endpoint; do not add pages for them without backend support.
- Image upload helpers shared with the seller feature live in `lib/image-upload.ts`.

## Buyer header and orders (notes)

- `SiteHeader` takes slots (`search`, `domainMenu`, `quickLinks`, `utilities`, `account`); `RootLayout` fills them with storefront/auth/cart/notification components. Bell and cart stay visible on phones; everything else is in the phone tab bar (Browse sheet, Orders, Messages, Account sheet).
- Notification behaviour is shared via `features/notifications/api/use-notification-actions.ts` (bell popover and `/account/notifications`).
- `GET /orders/buyer` has no status parameter, so My orders loads all pages once (`useAllBuyerOrders`, key `['orders','all']`) and filters/pages on the client; `?status=` and `?page=` live in the URL. Order thumbnails come from the public product endpoint (`useDiscoveryProduct`) and fall back to a monogram.

## Design system 2.0 (Phase 2)

- Tokens in `styles/index.css`: brand + `canvas`/`paper`/`mist` surfaces, `ink-subtle` (icons only), semantic `success|warning|danger|info` (+ `-soft`), type scale `text-hero|display|headline|title|eyebrow`, `shadow-overlay`, motion keyframes (`animate-dialog-in`, `animate-sheet-in-left`, `animate-toast-in`, …).
- Shared primitives in `components/ui/`: Button/IconButton (`buttonStyles`, `iconButtonStyles`, `pill`), Badge/ActiveBadge, Field/TextField/TextareaField/SelectField/SearchField, Dialog (native `<dialog>`, `placement` center|left|right) and ConfirmDialog, DropdownMenu/MenuItem/MenuSeparator, Tabs/TabPanel, Tooltip, Toaster (+ `toast()` from `stores/toast-store.ts`), Skeleton, Pagination, Breadcrumbs, PageHeader, EmptyState/ErrorState, StatCard, Avatar, ImageDropzone. Illustrations: `components/illustrations/` (SpotIllustration, PatternArt). Do not hand-roll these again.
- `cn()` only joins classes; it does not resolve conflicts. Never override a component's display/radius/size with className (e.g. `hidden` on an `inline-flex` button): wrap it, or use an option such as `pill`.
- Dialog focus: mark the initial target with `data-autofocus` (React's `autoFocus` does not reach the native dialog).
- Shells: buyer `RootLayout` (editorial header, `DomainMenu`, `HeaderSearch`, phone `BuyerTabBar`), seller `SellerLayout` (light studio sidebar), admin `AdminLayout` (dark control centre with a database status chip (`SystemStatus`, `GET /health/db`)). Seller/admin titles and breadcrumbs come from route `handle` (`lib/route-handle.ts`). Inside those shells `Container` is flush (`FlushContainerContext`).
- `/_design` is a dev-only component gallery; it is not in production builds.
