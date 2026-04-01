# Vendoz - Digital Product Marketplace

A comprehensive platform for selling digital products (ebooks, templates, audio, courses, software) with seller onboarding, secure delivery, admin controls, coupons, analytics, and support.

## Project Structure

```
Vendoz/
├── backend/                 # Node.js/NestJS API server
├── frontend/                # Next.js React application
├── database/                # PostgreSQL migrations & schema
├── docs/                    # Project documentation & specs
└── README.md               # This file
```

## MVP Features (Phase 1 - 6 weeks)

### Authentication & Authorization
- User signup/login with email verification
- JWT-based authentication
- Role-based access control (buyer, seller, admin)
- Password reset flow
- 2FA for sellers/admins (optional)

### Product Management
- Seller product upload with file handling
- Product versioning & status workflow (draft → pending → approved → live)
- Admin product approval/rejection
- Secure file storage (AWS S3)

### Checkout & Payments
- Stripe Checkout integration
- Shopping cart system
- Coupon/discount validation
- Order generation & status tracking

### Downloads & Licensing
- Signed expiring download links
- Download token tracking & limits
- Optional license key generation
- Secure delivery management

### Admin Dashboard
- User management (view, suspend, ban)
- Product approvals & rejections
- Order & refund management
- Coupon management
- Basic analytics & reporting

### Support System
- Support ticket CRUD
- Ticket assignment & status tracking
- Email notifications

### Analytics & Reporting
- Revenue tracking (daily/weekly/monthly)
- Sales metrics & top products
- Conversion rate tracking
- Seller-specific earnings
- Exportable reports

## Tech Stack

### Recommended
- **Frontend**: Next.js 13+ (React, TypeScript)
- **Backend**: NestJS (Node.js, TypeScript)
- **Database**: PostgreSQL 14+
- **Cache/Queue**: Redis
- **Object Storage**: AWS S3 + CloudFront
- **Payments**: Stripe (Checkout + Connect)
- **Email**: SendGrid/Mailgun
- **Monitoring**: Sentry, Prometheus
- **Search**: Algolia or PostgreSQL full-text search

### Optional
- **Vector DB**: PostgreSQL pgvector extension for semantic search
- **Automations**: Make/Zapier for webhooks
- **Analytics**: BigQuery or Postgres reporting DB

## Deployment Timeline (6-week sprint)

| Week | Focus |
|------|-------|
| 0 | Infrastructure setup, domain, TLS, environments |
| 1 | DB schema, auth, email verification, basic frontend |
| 2 | Product upload, storage pipeline, seller/admin dashboards |
| 3 | Stripe integration, webhooks, order creation, downloads |
| 4 | Coupons, support ticketing, admin panel |
| 5 | Analytics, QA, security hardening |
| 6 | Final QA, production deployment, soft launch |

## Getting Started

### Backend Setup
```bash
cd backend
npm install
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Database Setup
```bash
# Create PostgreSQL database
createdb vendoz

# Run migrations
npm run migrate
```

## API Documentation

See `/docs/API_SPECIFICATION.md` for complete REST API documentation.

## Database Schema

See `/database/SCHEMA.md` for ER diagram and table definitions.

## Security Checklist

- [x] HTTPS/HSTS enforcement
- [x] HttpOnly secure cookies
- [x] Stripe Checkout (no card data on servers)
- [x] Webhook signature verification
- [x] RBAC & principle of least privilege
- [x] Input sanitization & prepared statements
- [x] CSRF protection
- [x] Rate limiting
- [x] File scanning for uploads
- [x] Audit logging
- [x] Secrets management (AWS Secrets Manager)

## Acceptance Criteria (MVP)

- [ ] Users can sign up, verify email, and log in
- [ ] Sellers can upload products; admins can approve them
- [ ] Buyers can complete Stripe payments
- [ ] Users receive email with expiring download links
- [ ] Orders visible in buyer dashboard
- [ ] Coupons apply with usage limits enforced
- [ ] Admin can issue refunds
- [ ] Support tickets can be created & answered
- [ ] Basic revenue reports available

## Testing

- **Unit tests**: Payment logic, coupon validation, token generation
- **Integration tests**: Full checkout → webhook → order flow
- **E2E tests**: User journeys, seller upload, refunds
- **Security tests**: Auth tests, file upload tests

See `/docs/TESTING_PLAN.md` for details.

## Monitoring & Operations

- Uptime monitoring
- API latency tracking
- Webhook queue monitoring
- Daily DB backups
- Incident response plan

## Contributing

See `/docs/DEVELOPMENT_GUIDE.md` for contribution guidelines.

## License

Proprietary - All rights reserved
