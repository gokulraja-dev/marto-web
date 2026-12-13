import { createBrowserRouter } from 'react-router-dom'
import { RootLayout } from '@/app/layouts/root-layout'
import { RoleAwareLayout } from '@/app/layouts/role-aware-layout'
import { SellerLayout } from '@/app/layouts/seller-layout'
import { ErrorFallback } from '@/components/error-fallback'
import { NotFoundPage } from '@/app/not-found-page'
import { AccountPage, LoginPage, RegisterPage, RequireRole } from '@/features/auth'
import { AddressesPage } from '@/features/addresses'
import { CartPage } from '@/features/cart'
import { CheckoutPage, OrderConfirmationPage } from '@/features/checkout'
import { MessagesPage } from '@/features/conversations'
import { OrderDetailPage, OrdersPage } from '@/features/orders'
import {
  SellerCategoriesPage,
  SellerHomePage,
  SellerOrderDetailPage,
  SellerOrdersPage,
  SellerProductEditPage,
  SellerProductNewPage,
  SellerProductsPage,
  SellerProfilePage,
} from '@/features/seller'
import { HomePage, ProductDetailPage, SellerStorefrontPage } from '@/features/storefront'

// React Router catches render errors inside routes itself, so each top-level route needs an
// errorElement; the ErrorBoundary in main.tsx covers everything outside the router.
const errorElement = <ErrorFallback />

export const router = createBrowserRouter([
  // Seller area: its own shell, seller-only. Not nested in the buyer RootLayout.
  {
    element: <RequireRole roles={['SELLER']} />,
    errorElement,
    children: [
      {
        path: 'seller',
        element: <SellerLayout />,
        children: [
          { index: true, element: <SellerHomePage /> },
          { path: 'profile', element: <SellerProfilePage /> },
          { path: 'categories', element: <SellerCategoriesPage /> },
          { path: 'products', element: <SellerProductsPage /> },
          { path: 'products/new', element: <SellerProductNewPage /> },
          { path: 'products/:productId', element: <SellerProductEditPage /> },
          { path: 'orders', element: <SellerOrdersPage /> },
          { path: 'orders/:orderId', element: <SellerOrderDetailPage /> },
        ],
      },
    ],
  },
  // Conversations are shared by buyers and sellers, each inside their own shell. The guard sits
  // inside the layout so anonymous users and admins are handled exactly as before.
  {
    element: <RoleAwareLayout />,
    errorElement,
    children: [
      {
        element: <RequireRole roles={['BUYER', 'SELLER']} />,
        children: [
          { path: 'account/messages', element: <MessagesPage /> },
          { path: 'account/messages/:orderId', element: <MessagesPage /> },
        ],
      },
    ],
  },
  {
    element: <RootLayout />,
    errorElement,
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
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
