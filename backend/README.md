# Backend Project Structure

## Quick Start

```bash
cd backend
npm install
npm run dev
```

## Directory Structure

```
src/
├── app.module.ts                 # Root module
├── main.ts                       # Entry point
├── config/                       # Configuration
│   ├── database.config.ts
│   ├── jwt.config.ts
│   ├── stripe.config.ts
│   └── aws.config.ts
├── common/
│   ├── decorators/              # Custom decorators
│   │   ├── auth.decorator.ts
│   │   └── roles.decorator.ts
│   ├── guards/
│   │   ├── jwt-auth.guard.ts
│   │   └── roles.guard.ts
│   ├── interceptors/
│   │   ├── logging.interceptor.ts
│   │   └── transform.interceptor.ts
│   ├── filters/
│   │   └── all-exceptions.filter.ts
│   ├── pipes/
│   │   └── validation.pipe.ts
│   └── middleware/
│       ├── rate-limit.middleware.ts
│       └── cors.middleware.ts
├── modules/
│   ├── auth/
│   │   ├── auth.module.ts
│   │   ├── auth.service.ts
│   │   ├── auth.controller.ts
│   │   ├── dto/
│   │   │   ├── signup.dto.ts
│   │   │   ├── login.dto.ts
│   │   │   └── password-reset.dto.ts
│   │   └── strategies/
│   │       └── jwt.strategy.ts
│   ├── users/
│   │   ├── users.module.ts
│   │   ├── users.service.ts
│   │   ├── users.controller.ts
│   │   └── dto/
│   │       └── update-user.dto.ts
│   ├── products/
│   │   ├── products.module.ts
│   │   ├── products.service.ts
│   │   ├── products.controller.ts
│   │   ├── dto/
│   │   │   ├── create-product.dto.ts
│   │   │   └── update-product.dto.ts
│   │   └── entities/
│   ├── orders/
│   │   ├── orders.module.ts
│   │   ├── orders.service.ts
│   │   ├── orders.controller.ts
│   │   └── dto/
│   ├── coupons/
│   │   ├── coupons.module.ts
│   │   ├── coupons.service.ts
│   │   ├── coupons.controller.ts
│   │   └── dto/
│   ├── downloads/
│   │   ├── downloads.module.ts
│   │   ├── downloads.service.ts
│   │   └── downloads.controller.ts
│   ├── support/
│   │   ├── support.module.ts
│   │   ├── support.service.ts
│   │   ├── support.controller.ts
│   │   └── dto/
│   ├── webhooks/
│   │   ├── webhooks.module.ts
│   │   ├── webhooks.service.ts
│   │   └── webhooks.controller.ts
│   ├── analytics/
│   │   ├── analytics.module.ts
│   │   ├── analytics.service.ts
│   │   └── analytics.controller.ts
│   ├── admin/
│   │   ├── admin.module.ts
│   │   ├── admin.service.ts
│   │   └── admin.controller.ts
│   └── sellers/
│       ├── sellers.module.ts
│       ├── sellers.service.ts
│       └── sellers.controller.ts
├── services/
│   ├── stripe.service.ts        # Third-party services
│   ├── email.service.ts
│   ├── storage.service.ts
│   ├── cache.service.ts
│   ├── analytics-event.service.ts
│   └── file-processor.service.ts
├── database/
│   ├── data-source.ts
│   ├── entities/               # TypeORM entities
│   │   ├── user.entity.ts
│   │   ├── product.entity.ts
│   │   ├── order.entity.ts
│   │   └── ...
│   └── migrations/
│       └── [migration files]
└── utils/
    ├── validators.ts
    ├── helpers.ts
    └── constants.ts

test/
├── unit/
│   ├── auth.service.spec.ts
│   ├── products.service.spec.ts
│   └── ...
├── integration/
│   └── checkout.integration.spec.ts
└── e2e/
    └── purchase.e2e.spec.ts
```

## Core Services

### AuthService
- User authentication (signup, login, password reset)
- JWT token generation and validation
- 2FA implementation (TOTP)
- Email verification

### ProductService
- CRUD operations for products
- Full-text search implementation
- Product versioning
- Preview asset generation
- File upload and virus scanning

### OrderService
- Shopping cart management
- Checkout session creation
- Order creation and status tracking
- Refund processing

### CouponService
- Coupon CRUD and validation
- Usage tracking with atomic operations
- Discount calculation

### DownloadService
- Download token generation
- Token validation and expiration
- File delivery (S3 pre-signed URLs)

### StripeService
- Payment integration
- Webhook handling
- Refund processing
- Customer management

### EmailService
- Transactional email sending
- Email template rendering
- Retry logic for failed sends

### StorageService
- S3 file upload/download
- Virus/malware scanning
- File cleanup and archival

## Running Tests

```bash
# Unit tests
npm run test

# Watch mode
npm run test:watch

# Coverage report
npm run test:cov

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e
```

## Database Migrations

```bash
# Run migrations
npm run migrate

# Revert last migration
npm run migrate:revert

# Show migration status
npm run migrate:status

# Create new migration
npm run migrate:create -- src/database/migrations/CreateTableName
```

## Environment Variables

See `backend/.env.example` for required environment variables.

Key variables:
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `JWT_SECRET` - Secret key for JWT signing
- `STRIPE_SECRET_KEY` - Stripe API key
- `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` - AWS credentials
- `SENDGRID_API_KEY` - SendGrid API key
