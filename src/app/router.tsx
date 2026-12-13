import { createBrowserRouter } from 'react-router-dom'
import { RootLayout } from '@/app/layouts/root-layout'
import { NotFoundPage } from '@/app/not-found-page'
import { AccountPage, LoginPage, RegisterPage, RequireRole } from '@/features/auth'
import { AddressesPage } from '@/features/addresses'
import { CartPage } from '@/features/cart'
import { CheckoutPage, OrderConfirmationPage } from '@/features/checkout'
import { MessagesPage } from '@/features/conversations'
import { OrderDetailPage, OrdersPage } from '@/features/orders'
import { HomePage, ProductDetailPage, SellerStorefrontPage } from '@/features/storefront'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'products/:productId', element: <ProductDetailPage /> },
      { path: 'sellers/:slug', element: <SellerStorefrontPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      // Buyer-only pages go inside this guard.
      {
        element: <RequireRole roles={['BUYER']} />,
        children: [
          { path: 'account', element: <AccountPage /> },
          { path: 'account/addresses', element: <AddressesPage /> },
          { path: 'account/orders', element: <OrdersPage /> },
          { path: 'account/orders/:orderId', element: <OrderDetailPage /> },
          { path: 'cart', element: <CartPage /> },
          { path: 'checkout', element: <CheckoutPage /> },
          { path: 'orders/confirmation', element: <OrderConfirmationPage /> },
        ],
      },
      // Conversations are shared by buyers and sellers; admins are turned away by the guard.
      {
        element: <RequireRole roles={['BUYER', 'SELLER']} />,
        children: [
          { path: 'account/messages', element: <MessagesPage /> },
          { path: 'account/messages/:orderId', element: <MessagesPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
