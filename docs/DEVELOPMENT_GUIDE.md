# Development Guide

## Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL 14+
- Redis 7+
- AWS Account (S3 bucket for file storage)
- Stripe Account

## Local Development Setup

### 1. Clone & Install

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Environment Configuration

Create `.env` files in both frontend and backend:

**backend/.env**:
```env
# Server
NODE_ENV=development
PORT=3000
API_URL=http://localhost:3000

# Database
DATABASE_URL=postgresql://vendoz:vendoz_dev_password@localhost:5432/vendoz

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your_jwt_secret_key_min_32_chars
JWT_EXPIRES_IN=24h

# Stripe
STRIPE_PUBLIC_KEY=pk_test_xxx
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_test_xxx

# AWS S3
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_S3_BUCKET=vendoz-dev
AWS_S3_REGION=us-east-1

# Email
SENDGRID_API_KEY=sg_test_xxx
SENDGRID_FROM_EMAIL=noreply@vendoz.com

# Frontend
FRONTEND_URL=http://localhost:3001

# Logging
LOG_LEVEL=debug
SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
```

**frontend/.env.local**:
```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_STRIPE_PUBLIC_KEY=pk_test_xxx
NEXT_PUBLIC_BRAND_NAME=Vendoz
```

### 3. Database Setup

```bash
# Start PostgreSQL & Redis with Docker Compose
docker-compose up -d

# Run migrations
cd backend
npm run migrate

# Seed sample data (optional)
npm run seed
```

### 4. Start Development Servers

**Terminal 1 - Backend**:
```bash
cd backend
npm run dev
# Runs on http://localhost:3000
```

**Terminal 2 - Frontend**:
```bash
cd frontend
npm run dev
# Runs on http://localhost:3001
```

Visit http://localhost:3001 to access the application.

---

## Project Structure

### Backend (`/backend`)

```
backend/
├── src/
│   ├── modules/
│   │   ├── auth/              # Authentication & JWT
│   │   ├── users/             # User management
│   │   ├── products/          # Product CRUD & search
│   │   ├── orders/            # Order & payment processing
│   │   ├── coupons/           # Discount codes
│   │   ├── downloads/         # Download tokens & file delivery
│   │   ├── support/           # Support tickets
│   │   ├── admin/             # Admin dashboard APIs
│   │   ├── webhooks/          # Stripe webhooks
│   │   ├── analytics/         # Event tracking & reports
│   │   └── sellers/           # Seller dashboard & payouts
│   ├── common/
│   │   ├── interceptors/      # Request/response interceptors
│   │   ├── filters/           # Exception filters
│   │   ├── guards/            # Auth & role guards
│   │   ├── pipes/             # Validation pipes
│   │   ├── decorators/        # Custom decorators
│   │   └── middleware/        # Rate limiting, logging
│   ├── database/
│   │   ├── migrations/        # Database migrations
│   │   ├── seeds/             # Test data
│   │   └── entities/          # TypeORM entities
│   ├── config/                # Configuration
│   ├── services/
│   │   ├── stripe.service.ts
│   │   ├── email.service.ts
│   │   ├── storage.service.ts
│   │   └── cache.service.ts
│   └── main.ts               # App entry point
├── test/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── package.json
├── tsconfig.json
└── .env
```

### Frontend (`/frontend`)

```
frontend/
├── app/                       # Next.js App Router
│   ├── (auth)/               # Auth pages (signup, login, etc.)
│   ├── (marketplace)/        # Public pages (catalog, search)
│   ├── (dashboard)/          # Buyer dashboard
│   ├── (seller)/             # Seller dashboard
│   ├── (admin)/              # Admin dashboard
│   ├── api/                  # API routes (optional, use backend)
│   └── layout.tsx            # Root layout
├── components/               # Reusable components
│   ├── auth/
│   ├── product/
│   ├── cart/
│   ├── checkout/
│   ├── dashboard/
│   └── common/
├── hooks/                    # Custom React hooks
├── lib/
│   ├── api.ts               # API client
│   ├── auth.ts              # Auth utilities
│   ├── stripe.ts            # Stripe integration
│   └── utils.ts             # Helper functions
├── types/                    # TypeScript types
├── styles/                   # Global styles
├── public/                   # Static assets
├── package.json
├── tsconfig.json
├── next.config.js
└── .env.local
```

---

## Key Commands

### Backend

```bash
# Development
npm run dev                    # Start with hot reload
npm run build                  # Build for production
npm run start                  # Start production build

# Database
npm run migrate               # Run pending migrations
npm run migrate:revert        # Revert last migration
npm run seed                  # Seed test data
npm run typeorm              # TypeORM CLI

# Testing
npm run test                  # Run unit tests
npm run test:cov             # Coverage report
npm run test:e2e             # E2E tests

# Quality
npm run lint                  # ESLint
npm run format                # Prettier format
npm run type-check            # TypeScript check
```

### Frontend

```bash
# Development
npm run dev                    # Start dev server
npm run build                  # Build for production
npm run start                  # Start production build
npm run lint                   # ESLint
npm run type-check             # TypeScript check

# Testing
npm run test                   # Jest tests
npm run test:cov              # Coverage
```

---

## Code Style & Standards

### TypeScript

- Strict mode enabled
- No implicit any
- All functions typed
- Use interfaces for types

### NestJS Conventions

- Modules organize features
- Services contain business logic
- Controllers handle HTTP
- Use dependency injection
- Guards for auth/roles
- Interceptors for logging/transformation

### React/Next.js

- Functional components with hooks
- Custom hooks for logic
- Prop drilling minimized (context/providers)
- Responsive design (mobile-first)
- TypeScript for components

### Database

- Use TypeORM for queries
- Prepared statements (always)
- Migrations for schema changes
- Indexed for performance

---

## Testing Strategy

### Unit Tests
```bash
# Backend
npm run test -- auth.service.spec.ts
```

Focus: Business logic, validation, edge cases

### Integration Tests

```bash
# Backend
npm run test:integration
```

Focus: Module interactions, database queries, cache

### E2E Tests

```bash
# Frontend
npm run test:e2e

# Backend
npm run test:e2e
```

Focus: Complete user journeys (signup, purchase, download)

### Test Coverage

Target: 80%+ coverage

```bash
npm run test:cov
```

---

## Debugging

### Backend (NestJS)

**VSCode Debug Config** (`.vscode/launch.json`):
```json
{
  "type": "node",
  "request": "launch",
  "name": "Debug Backend",
  "program": "${workspaceFolder}/backend/dist/main.js",
  "restart": true,
  "runtimeArgs": ["--loader", "ts-node/esm"],
  "env": { "NODE_ENV": "development" }
}
```

### Frontend (Next.js)

**VSCode Debug Config**:
```json
{
  "type": "node",
  "request": "launch",
  "name": "Debug Frontend",
  "program": "${workspaceFolder}/frontend/node_modules/next/dist/bin/next",
  "args": ["dev"],
  "skipFiles": ["<node_internals>/**"]
}
```

### Database

```bash
# Connect to PostgreSQL CLI
psql -U vendoz -d vendoz

# Common queries
\dt                           # List tables
\d tablename                  # Describe table
SELECT * FROM users LIMIT 5;
```

---

## Git Workflow

### Branch Naming

- `feature/description` - New features
- `fix/description` - Bug fixes
- `refactor/description` - Code refactoring
- `docs/description` - Documentation

### Commit Messages

```
feat: add payment webhook handler
fix: resolve coupon validation race condition
docs: update API specification
refactor: extract auth logic to service
test: add E2E test for purchase flow
```

### Pull Request Process

1. Create feature branch from `develop`
2. Make commits with clear messages
3. Push branch and open PR
4. Request reviews (minimum 2)
5. CI/CD checks pass
6. Merge to develop
7. Merge develop → main for release

---

## Useful Tools & Resources

### Development
- [Stripe Dashboard](https://dashboard.stripe.com/test/dashboard)
- [Mailhog](http://localhost:8025) - Email testing
- [pgAdmin](http://localhost:5050) - DB management (optional)
- [Redis Commander](https://github.com/joeferner/redis-commander) - Redis UI

### Documentation
- [NestJS Docs](https://docs.nestjs.com)
- [Next.js Docs](https://nextjs.org/docs)
- [Stripe API Docs](https://stripe.com/docs/api)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)

### Security
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Stripe Security](https://stripe.com/docs/security)

---

## Troubleshooting

### Backend won't start

```bash
# Check if port 3000 is in use
lsof -i :3000

# Kill process
kill -9 <PID>

# Verify migrations ran
npm run migrate:status
```

### Database connection failed

```bash
# Check PostgreSQL is running
docker-compose ps

# Check connection string
echo $DATABASE_URL

# Restart database
docker-compose restart postgres
```

### Redis connection failed

```bash
# Check Redis is running
docker-compose ps

# Test Redis connection
redis-cli ping
# Should return: PONG
```

### File uploads not working

```bash
# Verify AWS credentials
echo $AWS_ACCESS_KEY_ID

# Check S3 bucket exists & permissions
aws s3 ls s3://vendoz-dev
```

---

## Performance Optimization

### Database

- Add indexes for frequently queried columns
- Use pagination for list endpoints
- Cache frequently accessed data (Redis)
- Monitor slow queries

### API

- Gzip compression
- Request/response validation
- Rate limiting
- API versioning

### Frontend

- Code splitting
- Image optimization
- Service workers
- Lazy loading components

---

## Deployment Checklist

Before deploying to production:

- [ ] All tests passing
- [ ] Zero warnings in lint
- [ ] Environment variables configured
- [ ] Database backups enabled
- [ ] Monitoring/alerts set up
- [ ] Security hardening complete
- [ ] Performance testing passed
- [ ] Documentation updated
