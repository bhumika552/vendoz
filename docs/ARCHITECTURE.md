# Architecture & System Design - Vendoz

## High-Level System Architecture

### Service Boundaries

```
┌──────────────────────────────────────────────────────────────────────┐
│                        Frontend Layer (Next.js)                       │
│  ┌─────────┬──────────────┬──────────────┬─────────────────────┐    │
│  │Homepage │  Marketplace │   Dashboard  │  Admin / Seller     │    │
│  │         │  / Search    │   / Orders   │  / Management       │    │
│  └────────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────────┘
                                   │
                    ┌──────────────┴──────────────┐
                    │                             │
┌───────────────────────────────────┐  ┌─────────────────────────────┐
│    API Gateway / Load Balancer    │  │  Static Assets / CDN        │
│  (Rate limit, CORS, caching)      │  │  (CSS, JS, Images, Files)   │
└───────────────────────────────────┘  └─────────────────────────────┘
                    │
┌───────────────────────────────────────────────────────────────────┐
│                    Backend API Layer (NestJS)                     │
├───────────────────────────────────────────────────────────────────┤
│  Modules:                                                         │
│  ├─ Auth (signup, login, 2FA, password reset)                     │
│  ├─ Users (profile, preferences, account management)              │
│  ├─ Products (CRUD, search, versioning, approval workflow)        │
│  ├─ Orders (checkout, payment processing, order management)       │
│  ├─ Coupons (creation, validation, usage tracking)                │
│  ├─ Downloads (token generation, file delivery)                   │
│  ├─ Support (tickets, messages, assignment)                       │
│  ├─ Analytics (event tracking, reporting)                         │
│  ├─ Admin (user management, suspensions, reports)                 │
│  ├─ Webhooks (Stripe events, payment processing)                  │
│  └─ Sellers (dashboard, payouts, KYC)                             │
└───────────────────────────────────────────────────────────────────┘
                    │
    ┌───────────────┼───────────────┬─────────────────┬──────────┐
    │               │               │                 │          │
    ▼               ▼               ▼                 ▼          ▼
┌────────┐   ┌────────────┐   ┌──────────┐    ┌──────────┐  ┌────┐
│Database│   │   Cache    │   │  Queue   │    │ Object   │  │DNS │
│(Postgres) │  (Redis)   │   │(Bull/   │    │ Storage  │  │    │
│Primary    │  Cluster   │   │Celery)  │    │ (S3)     │  │    │
└────────┘   └────────────┘   └──────────┘    └──────────┘  └────┘
    │
    └─ Replica (read-only)
```

## Detailed Module Architecture

### Authentication Module

```typescript
// Request → Auth Guard → JWT Validation → Role Check → Handler
// 
// Responsibilities:
// - Signup (email + password)
// - Login (JWT token generation)
// - Email verification (token validation)
// - Password reset (token generation & validation)
// - 2FA (TOTP/SMS optional)
// - Token refresh
// - Session management

Flow:
1. User submits email/password
2. Hash password with bcrypt
3. Store in database
4. Send verification email
5. On verification, enable account
6. Login returns JWT (24h expiry)
7. Frontend stores in localStorage
8. Subsequent requests include JWT in header
9. Guard validates JWT and attaches user to request
```

### Product Module

```typescript
// Seller Upload → File Processing → Admin Review → Live in Catalog

Product Lifecycle:
draft → pending → approved/rejected → live → archived

File Processing Pipeline:
1. Receive files (multipart upload)
2. Virus/malware scan (ClamAV or VirusTotal)
3. Store in S3 with server-side encryption
4. Generate preview assets
   - PDF: thumbnail extraction
   - Video: extract first frame
   - Audio: generate waveform
5. Create product record (status: pending)
6. Notify admin for review

Search Index:
- Full-text search on title, descriptions, tags
- Category filtering
- Price range filtering
- Sort by: newest, popular (rating), price

Versioning:
- Track changes when product updated
- Admin can compare versions
- Maintain audit trail
```

### Order & Payment Module

```typescript
// Cart → Checkout → Stripe → Webhook → Complete

Order Flow:
1. Add products to cart (in-memory or database)
2. Apply coupon code (validate and reserve usage)
3. Calculate totals (subtotal + tax + discount)
4. Initiate Stripe Checkout session
5. Customer enters payment info on Stripe (PCI-compliant)
6. Stripe processes payment
7. Webhook fires: payment_intent.succeeded
8. Backend:
   - Verify webhook signature
   - Mark order as completed
   - Generate download tokens
   - Create order items
   - Send receipt email
   - Credit seller balance
   - Update analytics

Payment Idempotency:
- Webhook handler uses idempotency keys
- Prevents duplicate order creation
- If webhook received twice, skips update

Refund Flow:
- Admin initiates refund via API
- Backend calls Stripe refund API
- Webhook: charge.refunded
- Revoke download tokens/licenses
- Return funds to customer
- Debit seller balance
- Send notifications
```

### Coupon & Discount Module

```typescript
// Create → Validate at Checkout → Apply Discount → Track Usage

Coupon Types:
- Percentage (e.g., 20% off)
- Fixed amount (e.g., $10 off)
- Free trial (future)

Scope:
- Global (all products)
- Category-specific
- Product-specific

Validation Rules:
- Date range check (active between start/end)
- Usage limit check (global max, per-user max)
- Minimum order amount check
- Combinable flag check

Atomic Reservation:
```sql
BEGIN TRANSACTION
SELECT * FROM coupons WHERE code = 'SUMMER20' FOR UPDATE;
IF usage_count < usage_limit_global THEN
  UPDATE coupon_usages SET usage_count = usage_count + 1;
  COMMIT;
ELSE
  ROLLBACK; -- Show error to user
END IF;
```

Analytics:
- Track coupon usage over time
- Identify most popular codes
- Monitor discount impact on revenue
- Measure coupon effectiveness
```

### Download & File Delivery

```typescript
// Generate Token → Validate Request → Sign S3 URL → Redirect

Download Token:
```json
{
  "token": "uuid-string",
  "orderItemId": "uuid",
  "expiresAt": "2025-02-14T00:00:00Z",
  "maxUses": 5,
  "usedCount": 1,
  "revoked": false
}
```

Delivery Options:
Option 1: Redirect to signed S3 URL
- Fast (client connects directly to S3)
- Requires CloudFront for distribution
- No server bandwidth used

Option 2: Stream from server
- More control
- Slower (server bandwidth used)
- Can track partial downloads

Signed URL Generation:
```
AWS SDK generates pre-signed URL
Valid for 15 minutes
Includes object key, timestamp, signature
CloudFront can sign as well (requires key pair)
```

Expiration Handling:
- Database scheduled job checks expired tokens
- Revoke tokens after 30 days
- Track usage (increments used_count on each download)
- Prevent reuse after max_uses reached
```

### Support Ticket Module

```typescript
// Create → Assign → Reply → Resolve → Close

Ticket Lifecycle:
open → pending (agent assigned) → resolved → closed

Features:
- Create ticket with subject/description
- Attach files (scanned for malware)
- Auto-assign based on tags or round-robin
- Send notifications on:
  - New ticket (to admin)
  - Reply to ticket (to customer)
  - Status change (to both)
- Reopen resolved tickets if needed
- Archive closed tickets after 90 days

Priority Levels:
- Low: Feature request, general question (4 hour response)
- Normal: Bug report, issue (2 hour response)
- High: Payment issue, access denied (30 min response)
- Urgent: Data loss, security (5 min response)

SLA (Service Level Agreement):
- Respond: within SLA time
- Resolve: within 24-48 hours depending on priority
- Escalate if SLA missed
```

### Analytics Module

```typescript
// Track Events → Aggregate → Report

Event Types:
- product_viewed (frontend)
- product_added_to_cart (frontend)
- checkout_started (frontend)
- order_completed (backend)
- payment_failed (backend)
- download_started (backend)
- support_ticket_created (backend)

Event Payload:
```json
{
  "type": "order_completed",
  "userId": "uuid",
  "orderId": "uuid",
  "amount": 49.99,
  "currency": "USD",
  "itemCount": 2,
  "paymentMethod": "stripe",
  "couponUsed": true,
  "timestamp": "2025-01-15T10:30:45Z"
}
```

Aggregation (Scheduled Jobs):
- Hourly: Calculate real-time metrics
- Daily: Revenue, orders, refunds
- Weekly: Trends, top products
- Monthly: MRR, seller earnings, reports

Reports:
- Revenue: daily, weekly, monthly breakdown
- Conversion: visit → add-to-cart → purchase
- Products: top sellers, poor performers
- Sellers: earnings, product count, payout schedule
- Customers: lifetime value, repeat purchase rate
- Support: tickets, resolution time, satisfaction

Export:
- CSV format
- Excel format
- PDF reports
- Scheduled email delivery
```

## Data Flow Diagrams

### Purchase Flow

```
User                Frontend           API                Database          Stripe
 │                    │                 │                   │                 │
 ├─ search ──────────→│                 │                   │                 │
 │                    ├─ GET /products ─→│─ query ──────────→│                 │
 │                    │ ←─ return ───────┤                   │                 │
 │ ←─ display ────────┤                 │                   │                 │
 │                    │                 │                   │                 │
 ├─ add to cart ─────→│                 │                   │                 │
 │                    ├─ POST /cart ───→│─ store ──────────→│                 │
 │                    │ ←─ ok ──────────┤                   │                 │
 │                    │                 │                   │                 │
 ├─ enter coupon ────→│                 │                   │                 │
 │                    ├─ POST /coupons/validate             │                 │
 │                    │ ←─ discount ────┤─ validate ──────→│                 │
 │                    │                 │                   │                 │
 ├─ checkout ────────→│                 │                   │                 │
 │                    ├─ POST /checkout ─→│─ reserve coupon→│                 │
 │                    │                 │ ←──── ok ─────────┤                 │
 │                    │ ←─ session_id ──┤─ create session ─→│                 │─→
 │                    │                 │ ←─ session_id ────┤─────────────────┤
 │ ←─ redirect ───────┤                 │                   │                 │
 │                    │                 │                   │                 │
 ├─────────────────────────────────────────────────────────────────→│         │
 │           (Stripe Checkout page - enters card)                   │         │
 │ ←────────────────────────────────────────────────────────────────┤         │
 │                    │                 │                   │                 │
 │                    │                 │←─ payment_intent.succeeded webhook──┤
 │                    │                 │                   │                 │
 │                    │                 ├─ verify signature │                 │
 │                    │                 ├─ create order ───→│                 │
 │                    │                 ├─ gen download ───→│                 │
 │                    │                 ├─ update seller ──→│                 │
 │                    │                 ├─ commit coupon ──→│                 │
 │                    │                 ├─ send email ──────────────→ User   │
 │                    │                 │                   │                 │
 │ ←─ order confirm ──┤                 │                   │                 │
 │                    │                 │                   │                 │
```

### Seller Upload Flow

```
Seller              Frontend           API                  Database         S3
 │                    │                 │                    │                │
 ├─ upload form ─────→│                 │                    │                │
 │                    ├─ POST /products/upload              │                │
 │                    │ (multipart form with files)         │                │
 │                    │ ←─ processing ─→│─ virus scan ──────────────────────→│
 │                    │                 │ ←─ ok ────────────────────────────┤
 │                    │                 ├─ gen preview ─────────────────────→│
 │                    │                 ├─ create product ──→│               │
 │                    │ ←─ pending ─────┤                    │               │
 │ ←─ dashboard ──────┤                 │                    │               │
 │                    │                 │                    │               │
 │                    │                 ├─ notify admin ─────────────────────→
 │
 Admin               Admin Frontend    API
 │                    │                 │
 ├─ login ───────────→│                 │
 │                    ├─ GET /admin/products/pending
 │                    │ ←─ list ────────┤
 │ ←─ list ───────────┤                 │
 │                    │                 │
 ├─ approve ─────────→│                 │
 │                    ├─ POST /admin/products/:id/approve
 │                    │ ←─ ok ──────────┤─ update product ──→ DB
 │                    │                 │ ├─ status = live
 │                    │                 │ ├─ notify seller
 │                    │                 │ ├─ update catalog
 │ ←─ confirmed ──────┤                 │
```

## Caching Strategy

### Redis Cache Layers

```
Layer 1: Session Cache
- User login sessions (JWT tokens)
- TTL: 24 hours (matches JWT expiry)
- Key: session:{userId}

Layer 2: User Data Cache
- User profile, role, permissions
- TTL: 1 hour
- Key: user:{userId}
- Invalidate on profile update

Layer 3: Product Catalog Cache
- Live products for listing
- TTL: 5 minutes (frequently changes)
- Key: products:{page}:{filter}
- Invalidate on new product/approval

Layer 4: Coupon Cache
- Active coupon codes
- TTL: 1 minute (usage counts change)
- Key: coupon:{code}
- Invalidate on usage or expiry

Layer 5: Analytics Cache
- Real-time metrics (today's revenue)
- TTL: 5 minutes
- Key: analytics:revenue:today
```

### Cache Invalidation Strategy

```
When to invalidate:
- Product created/updated/deleted
- Order completed (seller balance, product stats)
- Coupon usage (usage count changed)
- User profile updated

Implementation:
- Event-driven (pub/sub)
- Database triggers to publish events
- Worker processes events and invalidates cache
```

## Queue Architecture

### Background Jobs

```
Job Types:
1. Email sending (transactional)
   - Order receipt
   - Password reset
   - Verification emails
   - Support ticket updates
   - Payout notifications

2. File processing
   - Virus scanning
   - Preview generation (thumbnails, waveforms)
   - S3 upload

3. Analytics
   - Event aggregation
   - Daily report generation
   - Metric calculation

4. Maintenance
   - Cleanup expired tokens
   - Archive old support tickets
   - Purge old logs
   - Update search indexes

Queue System: Redis + Bull (Node.js)
- Persistent storage in Redis
- Automatic retry with exponential backoff
- Job priorities
- Worker pool (configurable)
- Dead letter queue for failed jobs
```

## Security Architecture

### Authentication & Authorization

```
┌─────────────────────────────────────────────┐
│  Frontend                                    │
│  └─ Login form                               │
└─────────────────────────────────────────────┘
         │
         ↓
┌─────────────────────────────────────────────┐
│  Backend API                                 │
│  ├─ Validate email + password               │
│  ├─ Hash password with bcrypt               │
│  ├─ Generate JWT token                      │
│  └─ Return token + refresh token            │
└─────────────────────────────────────────────┘
         │
         ↓
┌─────────────────────────────────────────────┐
│  Frontend                                    │
│  ├─ Store JWT in localStorage               │
│  ├─ Include JWT in Authorization header     │
│  └─ On app load, refresh if expiring       │
└─────────────────────────────────────────────┘
         │
         ↓
┌─────────────────────────────────────────────┐
│  Subsequent Requests                        │
│  Authorization: Bearer {jwt_token}          │
└─────────────────────────────────────────────┘
         │
         ↓
┌─────────────────────────────────────────────┐
│  Backend Guard/Middleware                   │
│  ├─ Extract token from header               │
│  ├─ Verify signature                        │
│  ├─ Check expiration                        │
│  ├─ Attach user to request                  │
│  └─ Check role-based access                 │
└─────────────────────────────────────────────┘
         │
         ↓
┌─────────────────────────────────────────────┐
│  Route Handler                              │
│  ├─ Execute business logic                  │
│  ├─ Log action to audit trail               │
│  └─ Return response                         │
└─────────────────────────────────────────────┘
```

### Payment Security

```
PCI Compliance:
- Never store card data on servers
- Use Stripe Checkout (hosted)
- Use Stripe API only for processing

Flow:
1. Frontend initiates Stripe Checkout
2. Customer enters card on Stripe domain
3. Stripe processes payment
4. Backend receives payment_intent.succeeded webhook
5. Backend verifies webhook signature (using secret)
6. Mark order as completed
7. Process fulfillment

Webhook Security:
- Verify Stripe signature on every webhook
- Use webhook secret to validate
- Prevent replay attacks (check idempotency)
- Timeout old webhooks
```

## Error Handling & Resilience

### Circuit Breaker Pattern

```
For external APIs (Stripe, SendGrid, S3):

CLOSED → Request passes through
OPEN → Requests fail fast (don't call API)
HALF_OPEN → Allow limited requests to test recovery

Transition:
- CLOSED → OPEN: Error rate > 50% for 10 requests
- OPEN → HALF_OPEN: Wait 60 seconds
- HALF_OPEN → CLOSED: Test request succeeds
```

### Retry Strategy

```
Transient Errors (retry with backoff):
- Network timeout
- 5xx server error
- Rate limit (429)

Non-transient (don't retry):
- 4xx client error
- Invalid input
- Authentication error

Backoff:
- Exponential: 1s, 2s, 4s, 8s, 16s (max)
- Jitter: Add randomness to prevent thundering herd
- Max retries: 3-5 depending on operation
```

## Scalability Considerations

### Horizontal Scaling (adds servers)

```
Stateless API servers → Horizontal scaling easy
- No server-side sessions
- JWT for authentication
- All servers can handle any request
- Load balancer distributes traffic

Database Read Replicas:
- Primary handles writes
- Replicas handle read queries
- Replication lag: usually < 1s
- Useful for: analytics, bulk exports, searches

Redis Cluster:
- Hash slots distribute data
- Multiple nodes store cache
- Automatic failover
- Scales up to 1000+ nodes
```

### Vertical Scaling (bigger servers)

```
When to scale:
- Database: Complex queries, large dataset
- Redis: Cache doesn't fit in memory
- API server: Single server at 80%+ CPU

Database Optimization:
- Add indexes
- Query optimization
- Partitioning large tables
- Archive old data
```

### Performance Targets

```
API Endpoint Response Times (p95):
- Simple query: < 100ms
- Search: < 500ms
- Checkout: < 1000ms
- File upload: < 5000ms

Availability:
- Target: 99.9% uptime (8.7 hours/month acceptable downtime)
- SLA: 99% (43 minutes/month acceptable downtime)
```
