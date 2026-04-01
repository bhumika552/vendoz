# Testing & QA Plan - Vendoz

## Overview

Comprehensive testing strategy covering unit, integration, E2E, security, and performance testing.

## Testing Pyramid

```
        /\
       /  \  E2E Tests (10%)
      /    \
     /------\
    /        \ Integration Tests (30%)
   /          \
  /------------\
 /              \ Unit Tests (60%)
/________________\
```

---

## 1. Unit Tests

### Focus Areas

- Business logic (no external dependencies)
- Validation rules
- Edge cases
- Error handling

### Backend Unit Tests

#### Auth Service
```
✓ Hash password correctly
✓ Verify password matches hash
✓ Generate JWT token with correct claims
✓ Validate token expiration
✓ Reject malformed tokens
✓ Email verification flow
✓ Password reset token generation
```

#### Product Service
```
✓ Create product with valid data
✓ Validate product slug uniqueness
✓ Update product status
✓ Apply featured flag
✓ Calculate product rating
✓ Parse product metadata
```

#### Order Service
```
✓ Generate unique order number
✓ Calculate order totals (subtotal + tax + discount)
✓ Apply coupon discount
✓ Update order status
✓ Validate order state transitions
```

#### Coupon Service
```
✓ Validate coupon code exists
✓ Check coupon date validity
✓ Verify usage limits
✓ Calculate discount amount
✓ Check minimum order requirements
✓ Atomic coupon reservation
```

#### Download Service
```
✓ Generate download token
✓ Set expiration correctly
✓ Track download count
✓ Revoke token
✓ Validate token not expired
```

### Frontend Unit Tests

#### Auth Context
```
✓ Store JWT token in localStorage
✓ Retrieve user from token
✓ Logout clears token
✓ Refresh token on app load
```

#### Cart Reducer
```
✓ Add item to cart
✓ Remove item from cart
✓ Update item quantity
✓ Calculate cart total
✓ Clear cart
✓ Apply coupon code
```

#### Form Validation
```
✓ Email validation
✓ Password strength check
✓ Required field validation
✓ Price format validation
```

**Commands**:
```bash
# Backend
npm run test                  # Run all unit tests
npm run test:watch           # Watch mode
npm run test:cov             # Coverage report

# Frontend
npm run test                  # Jest tests
npm run test -- --coverage
```

**Target Coverage**: 80%+

---

## 2. Integration Tests

### Focus Areas

- Service interactions
- Database queries
- Cache behavior
- External API calls (mocked)

### Backend Integration Tests

#### Auth Module
```
✓ Signup creates user and seller profile
✓ Login returns valid JWT
✓ Email verification unlocks account
✓ Password reset sends email
✓ 2FA TOTP generation and validation
✓ Rate limiting on failed attempts
✓ Account lockout after 5 failures
```

#### Product Module
```
✓ Create product and save to DB
✓ Upload files to S3
✓ Generate product preview assets
✓ Update product and version history
✓ Admin approval changes status
✓ Product appears in catalog when live
✓ Full-text search finds product
```

#### Order Module
```
✓ Create order from cart
✓ Calculate tax correctly
✓ Stripe payment integration
✓ Webhook updates order status
✓ Generate download tokens
✓ Send receipt email
✓ Update seller balance
```

#### Coupon Module
```
✓ Create coupon
✓ Validate and apply at checkout
✓ Reserve coupon usage (atomic)
✓ Usage limit enforced
✓ Coupon applies correctly to discount
✓ Refund releases coupon usage
```

#### Support Module
```
✓ Create support ticket
✓ Assign to agent
✓ Add message to ticket
✓ Update ticket status
✓ Send notification emails
✓ Query ticket history
```

### Frontend Integration Tests

#### Auth Flow
```
✓ Signup form submits to backend
✓ Login redirects to dashboard
✓ Logout clears auth state
✓ Protected routes redirect to login
✓ 2FA modal appears for admin
```

#### Checkout Flow
```
✓ Add product to cart
✓ Update cart totals
✓ Apply coupon code
✓ Open Stripe checkout
✓ Complete payment
✓ Show order confirmation
```

**Commands**:
```bash
# Backend
npm run test:integration
npm run test:integration -- --watch

# Frontend
npm run test:integration
```

---

## 3. End-to-End Tests

### Focus Areas

- Complete user journeys
- Real database (test DB)
- Actual external calls (test credentials)
- UI interactions

### E2E User Journeys

#### 1. Buyer Purchase Flow
```
GIVEN: Anonymous user on homepage
WHEN: User searches for product
THEN: Product appears in results

WHEN: User clicks product
THEN: Product detail page loads with description, price

WHEN: User clicks "Add to Cart"
THEN: Item added to cart

WHEN: User views cart
THEN: Correct item and price shown

WHEN: User enters coupon code "SUMMER20"
THEN: Discount applied and total recalculated

WHEN: User proceeds to checkout
THEN: Stripe checkout opens

WHEN: User completes Stripe payment with test card
THEN: Payment succeeds

WHEN: Webhook processes payment_intent.succeeded
THEN: Order created in database

THEN: User receives email with download link
THEN: Download link works and file downloads

THEN: Order appears in user dashboard
THEN: User can download again (if remaining uses)
```

**Test File**: `e2e/buyer-purchase.e2e.ts`

#### 2. Seller Upload Flow
```
GIVEN: Verified seller logged in
WHEN: Click "Upload Product"
THEN: Product form loads

WHEN: Fill form (title, price, description)
AND: Upload ZIP file
THEN: Files accepted and preview generated

WHEN: Submit product
THEN: Product created with status "pending"
THEN: Seller sees in dashboard

GIVEN: Admin dashboard open
WHEN: Click "Pending Products"
THEN: Seller product appears

WHEN: Admin reviews and clicks "Approve"
THEN: Product status changes to "live"

THEN: Product appears in public catalog
THEN: Buyers can purchase it
```

**Test File**: `e2e/seller-upload.e2e.ts`

#### 3. Refund Flow
```
GIVEN: Buyer with completed order
WHEN: Opens support ticket requesting refund
THEN: Ticket created

GIVEN: Support agent or admin dashboard
WHEN: Agent reviews ticket
AND: Clicks "Issue Refund"
THEN: Refund API called to Stripe

WHEN: Webhook processes charge.refunded
THEN: Order status changes to "refunded"

THEN: Download tokens revoked
THEN: Buyer receives refund email
THEN: Seller receives notification
```

**Test File**: `e2e/refund-flow.e2e.ts`

#### 4. Admin Management
```
GIVEN: Admin dashboard
WHEN: Navigate to Users
THEN: User list loads

WHEN: Search for user
THEN: Results filtered correctly

WHEN: Click user and click "Suspend"
THEN: User account suspended

WHEN: Navigate to Reports → Sales
AND: Select date range
THEN: Report generated with metrics

WHEN: Export as CSV
THEN: CSV downloaded correctly
```

**Test File**: `e2e/admin-management.e2e.ts`

### E2E Test Structure

```typescript
// Example E2E test using Playwright/Cypress

describe('Buyer Purchase Flow', () => {
  beforeAll(async () => {
    // Setup test data
    // Create test products
    // Create test user
  });

  test('Should complete purchase and receive download link', async () => {
    // Navigate to homepage
    await page.goto('http://localhost:3001');
    
    // Search for product
    await page.fill('[data-testid="search-input"]', 'React Course');
    await page.click('[data-testid="search-button"]');
    
    // Click product
    await page.click('[data-testid="product-card"]');
    expect(await page.title()).toContain('React Course');
    
    // Add to cart
    await page.click('[data-testid="add-to-cart"]');
    
    // Verify cart updated
    const cartCount = await page.$eval('[data-testid="cart-count"]', el => el.textContent);
    expect(cartCount).toBe('1');
    
    // Open cart
    await page.click('[data-testid="cart-button"]');
    
    // Apply coupon
    await page.fill('[data-testid="coupon-input"]', 'SUMMER20');
    await page.click('[data-testid="apply-coupon"]');
    
    // Verify discount applied
    const newTotal = await page.$eval('[data-testid="total-price"]', el => el.textContent);
    expect(parseFloat(newTotal)).toBeLessThan(49.99);
    
    // Checkout
    await page.click('[data-testid="checkout-button"]');
    
    // Stripe checkout
    await page.fill('[placeholder="Email"]', 'buyer@test.com');
    await page.fill('[placeholder="Card number"]', '4242 4242 4242 4242');
    // ... fill other fields
    await page.click('[data-testid="pay-button"]');
    
    // Wait for order confirmation
    await page.waitForNavigation();
    expect(page.url()).toContain('/order-confirmation');
    
    // Verify email sent (check in test email inbox)
    // Download product
    await page.click('[data-testid="download-button"]');
  });
});
```

**Commands**:
```bash
# E2E tests (Playwright or Cypress)
npm run test:e2e
npm run test:e2e -- --headed  # Show browser
npm run test:e2e -- --debug   # Debug mode
```

---

## 4. Security Testing

### SAST (Static Application Security Testing)

```bash
# Backend
npm run lint                  # ESLint (includes security rules)
npm audit                     # Dependency vulnerabilities
npm run security:check        # SonarQube/Snyk

# Frontend
npm audit
npm run lint -- --security
```

### DAST (Dynamic Application Security Testing)

#### SQL Injection
```
Test payloads:
- ' OR '1'='1
- "; DROP TABLE users; --
- admin'--
- 1 UNION SELECT NULL--

Expected: All queries use prepared statements (ORM)
```

#### Authentication Bypass
```
- Tamper with JWT token
- Access protected endpoints without auth
- Bypass 2FA
- Session fixation

Expected: All attempts rejected with 401/403
```

#### File Upload Exploits
```
- Upload executable (.exe, .sh)
- Upload malicious ZIP (zip bomb)
- Upload with double extension (.jpg.php)
- Upload oversized file

Expected: All rejected or scanned before storage
```

#### XSS (Cross-Site Scripting)
```
Test inputs:
- <script>alert('xss')</script>
- <img src=x onerror="alert('xss')">
- javascript:alert('xss')

Expected: All escaped/sanitized in output
```

#### CSRF (Cross-Site Request Forgery)
```
- POST request without CSRF token
- Token validation should fail

Expected: All forms protected with CSRF tokens
```

### Automated Security Scanning

```bash
# OWASP ZAP (baseline scan)
docker run -t owasp/zap2docker-baseline:latest \
  -t http://localhost:3000/api

# Snyk vulnerability scanning
npm install -g snyk
snyk test
snyk monitor

# SonarQube code quality
docker run -d --name sonarqube \
  -p 9000:9000 sonarqube:latest
```

---

## 5. Performance Testing

### Load Testing

#### Objective
Test system behavior under normal and peak loads.

#### Test Scenarios

**Scenario 1: Product Catalog Browsing**
```
- 100 concurrent users
- Each browses products for 5 minutes
- Navigate: home → search → product detail → category
- Target: < 500ms response time (p95)

Command:
npm run load-test -- --scenario browse --users 100 --duration 300
```

**Scenario 2: Checkout Flow**
```
- 50 concurrent users
- Each completes purchase
- Target: < 1000ms response time (p95)
- No errors during payment processing

Command:
npm run load-test -- --scenario checkout --users 50
```

**Scenario 3: Download Surge**
```
- 200 concurrent users downloading files
- Target: Handle all without timeouts
- Monitor storage bandwidth

Command:
npm run load-test -- --scenario download --users 200
```

### Stress Testing

```
Gradually increase load until system breaks:
- Start: 10 users
- Increment: +10 users every 30 seconds
- Measure: When error rate exceeds 5%

Expected: System handles 300+ concurrent users
```

### Browser Performance Testing

```bash
# Lighthouse CI
npm run lighthouse -- --budgets=budgets.json

# Metrics to track:
# - Largest Contentful Paint (LCP) < 2.5s
# - First Input Delay (FID) < 100ms
# - Cumulative Layout Shift (CLS) < 0.1
```

### Database Query Performance

```sql
-- Slow query log
SET log_min_duration_statement = 1000;

-- Analyze query plans
EXPLAIN ANALYZE SELECT * FROM products 
WHERE to_tsvector('english', title) @@ to_tsquery('english', 'react');

-- Expected: Index scan, not sequential scan
```

---

## 6. Acceptance Criteria Validation

### MVP Features Checklist

- [ ] **Authentication**
  - [ ] Signup with email verification
  - [ ] Login with JWT
  - [ ] Password reset
  - [ ] Account suspension/ban

- [ ] **Product Management**
  - [ ] Seller can upload product
  - [ ] File validation (virus scan)
  - [ ] Admin can approve/reject
  - [ ] Live products visible in catalog

- [ ] **Checkout & Payments**
  - [ ] Add to cart works
  - [ ] Stripe checkout integration
  - [ ] Payment processed successfully
  - [ ] Order created in database

- [ ] **Downloads & Licensing**
  - [ ] Download link in email
  - [ ] Link expires after 30 days
  - [ ] Download count limited
  - [ ] Refund revokes access

- [ ] **Coupons**
  - [ ] Code applies discount
  - [ ] Usage limits enforced
  - [ ] Per-user limits work
  - [ ] Expired coupons rejected

- [ ] **Admin Dashboard**
  - [ ] View all users
  - [ ] Suspend users
  - [ ] Approve products
  - [ ] Issue refunds
  - [ ] Generate reports

- [ ] **Support System**
  - [ ] Create ticket
  - [ ] Reply to ticket
  - [ ] Assign to agent
  - [ ] Close ticket
  - [ ] Email notifications

- [ ] **Analytics**
  - [ ] Track orders
  - [ ] Revenue reports
  - [ ] Top products
  - [ ] Conversion metrics

---

## 7. QA Process

### Pre-Release Checklist

**Code Review**
- [ ] All PR reviews completed
- [ ] Zero critical warnings
- [ ] Tests passing (100%)
- [ ] Security scan passed

**Functionality Testing**
- [ ] All user journeys tested
- [ ] Edge cases covered
- [ ] Error handling verified
- [ ] Responsive design checked

**Performance**
- [ ] Load tests passed
- [ ] Page load < 2.5s
- [ ] API response < 500ms (p95)
- [ ] Database queries optimized

**Security**
- [ ] SAST scan passed
- [ ] DAST scan passed
- [ ] Dependencies audited
- [ ] Secrets not exposed

**Deployment**
- [ ] DB backups verified
- [ ] Monitoring alerts set
- [ ] Rollback plan ready
- [ ] Production config verified

### Bug Triage Process

1. **Report**: Create bug with reproduction steps
2. **Severity**: Critical, High, Medium, Low
3. **Assign**: To appropriate developer
4. **Review**: In standup meeting
5. **Fix**: Implement fix with test
6. **Verify**: QA confirms fix
7. **Release**: Deploy in next sprint

---

## 8. Monitoring & Alerting

Post-launch, monitor:

- **Uptime**: Target 99.9%
- **API Errors**: Alert if > 1% requests fail
- **Payment Failures**: Alert immediately
- **Slow Queries**: Alert if > 1s
- **High Memory**: Alert if > 85% used
- **Disk Space**: Alert if > 80% used
- **Webhook Delays**: Alert if > 5 min backlog

---

## Test Data

### Test Users

```json
{
  "admin": {
    "email": "admin@test.com",
    "password": "AdminPassword123!",
    "role": "admin"
  },
  "seller": {
    "email": "seller@test.com",
    "password": "SellerPassword123!",
    "role": "seller"
  },
  "buyer": {
    "email": "buyer@test.com",
    "password": "BuyerPassword123!",
    "role": "buyer"
  }
}
```

### Test Products

- React Advanced Course ($49.99)
- Vue.js Masterclass ($39.99)
- Web Design Template Pack ($19.99)

### Test Coupons

- SUMMER20 (20% off, 100 uses, expires 2025-08-31)
- WELCOME10 (10% off, unlimited per user)
- STUDENT (fixed $5 off, minimum $30 order)
