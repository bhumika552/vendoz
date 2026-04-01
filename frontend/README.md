# Frontend Project Structure

## Quick Start

```bash
cd frontend
npm install
npm run dev
```

Access at http://localhost:3001

## Directory Structure

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/                  # Auth routes
│   │   ├── signup/
│   │   ├── login/
│   │   ├── forgot-password/
│   │   └── reset-password/
│   ├── (marketplace)/           # Public routes
│   │   ├── layout.tsx
│   │   ├── page.tsx             # Homepage
│   │   ├── search/
│   │   ├── products/[slug]/
│   │   └── categories/[slug]/
│   ├── (dashboard)/             # Buyer dashboard
│   │   ├── dashboard/
│   │   ├── orders/
│   │   ├── downloads/
│   │   ├── settings/
│   │   └── profile/
│   ├── (seller)/                # Seller dashboard
│   │   ├── seller/
│   │   ├── seller/products/
│   │   ├── seller/upload/
│   │   ├── seller/analytics/
│   │   └── seller/payouts/
│   ├── (admin)/                 # Admin dashboard
│   │   ├── admin/
│   │   ├── admin/users/
│   │   ├── admin/products/
│   │   ├── admin/orders/
│   │   ├── admin/coupons/
│   │   ├── admin/reports/
│   │   └── admin/support/
│   ├── checkout/
│   ├── api/                     # API routes (if needed)
│   ├── layout.tsx               # Root layout
│   └── loading.tsx              # Global loading state
├── components/
│   ├── auth/
│   │   ├── SignupForm.tsx
│   │   ├── LoginForm.tsx
│   │   └── PasswordResetForm.tsx
│   ├── product/
│   │   ├── ProductCard.tsx
│   │   ├── ProductDetail.tsx
│   │   ├── ProductGrid.tsx
│   │   └── ProductSearch.tsx
│   ├── cart/
│   │   ├── CartView.tsx
│   │   ├── CartItem.tsx
│   │   └── CouponInput.tsx
│   ├── checkout/
│   │   ├── CheckoutForm.tsx
│   │   ├── StripeCheckout.tsx
│   │   ├── OrderSummary.tsx
│   │   └── PaymentMethods.tsx
│   ├── dashboard/
│   │   ├── OrderHistory.tsx
│   │   ├── DownloadsList.tsx
│   │   └── ProfileSettings.tsx
│   ├── seller/
│   │   ├── ProductUploadWizard.tsx
│   │   ├── SellerStats.tsx
│   │   └── PayoutSettings.tsx
│   ├── admin/
│   │   ├── UserManagement.tsx
│   │   ├── ProductApprovalQueue.tsx
│   │   ├── OrderManagement.tsx
│   │   ├── CouponManager.tsx
│   │   └── ReportsPanel.tsx
│   ├── common/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   ├── Sidebar.tsx
│   │   ├── Modal.tsx
│   │   ├── Breadcrumb.tsx
│   │   ├── Pagination.tsx
│   │   ├── Loading.tsx
│   │   └── Error.tsx
│   └── layout/
│       ├── AuthLayout.tsx
│       ├── DashboardLayout.tsx
│       └── AdminLayout.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── useCart.ts
│   ├── useProducts.ts
│   ├── useOrders.ts
│   ├── useCoupon.ts
│   ├── usePagination.ts
│   ├── useForm.ts
│   └── useLocalStorage.ts
├── lib/
│   ├── api.ts                  # Axios instance + interceptors
│   ├── auth.ts                 # Auth utilities
│   ├── stripe.ts               # Stripe integration
│   ├── utils.ts                # Helper functions
│   └── constants.ts            # Constants
├── store/
│   ├── authStore.ts            # Zustand auth store
│   ├── cartStore.ts            # Zustand cart store
│   ├── uiStore.ts              # Zustand UI state
│   └── types.ts                # Store types
├── types/
│   ├── api.ts                  # API response types
│   ├── models.ts               # Data models
│   ├── forms.ts                # Form types
│   └── index.ts                # Index file
├── styles/
│   ├── globals.css
│   ├── variables.css
│   └── components.css
├── utils/
│   ├── validators.ts
│   ├── formatters.ts           # Format date, price, etc.
│   ├── error-handler.ts
│   └── analytics.ts            # Google Analytics, etc.
├── public/
│   ├── images/
│   ├── icons/
│   └── ...
├── middleware.ts               # Next.js middleware (auth)
├── next.config.js
├── tailwind.config.js
└── postcss.config.js

test/
├── unit/
│   ├── components/
│   └── hooks/
├── integration/
└── e2e/
    ├── auth.spec.ts
    ├── purchase.spec.ts
    └── checkout.spec.ts
```

## Key Features

### Authentication
- Signup/Login flows
- JWT token management
- Protected routes
- Session persistence

### Marketplace
- Product search and filtering
- Category browsing
- Product detail pages
- Responsive design

### Shopping Cart
- Add/remove products
- Coupon code application
- Real-time total calculation

### Checkout
- Stripe Checkout integration
- Order confirmation
- Download link display
- Email receipt

### Buyer Dashboard
- Order history
- Download management
- Profile settings
- Invoice viewing

### Seller Dashboard
- Product upload wizard
- Sales analytics
- Earnings tracking
- Payout management

### Admin Dashboard
- User management
- Product approval queue
- Order management
- Coupon administration
- Reports & analytics

## Running Tests

```bash
# Unit & integration tests
npm run test

# Watch mode
npm run test:watch

# Coverage report
npm run test:cov

# E2E tests (Playwright)
npm run test:e2e
npm run test:e2e:debug
```

## Environment Variables

See `frontend/.env.local.example` for required variables.

Key variables:
- `NEXT_PUBLIC_API_URL` - Backend API URL
- `NEXT_PUBLIC_STRIPE_PUBLIC_KEY` - Stripe public key
- `NEXT_PUBLIC_BRAND_NAME` - Application name

## Styling

- **Tailwind CSS** for utility styles
- **CSS Modules** for component-specific styles
- **Responsive Design** (mobile-first approach)
- **Dark Mode** support (optional)

## Performance

- **Code Splitting** - Automatic with Next.js
- **Image Optimization** - Using Next.js Image component
- **Route Prefetching** - For improved UX
- **Dynamic Imports** - For heavy components

## Deployment

Recommended deployment options:
1. **Vercel** (Next.js optimized)
2. **AWS Amplify** (Full AWS ecosystem)
3. **Docker + ECS** (Custom deployment)
4. **Traditional VPS** (Standalone)
