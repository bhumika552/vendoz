# Database Schema - Vendoz

## Entity Relationship Diagram

```
users ←→ sellers
  ↓
  ├→ products (seller_id)
  │   ├→ product_versions
  │   └→ files
  ├→ orders (user_id)
  │   ├→ order_items (order_id)
  │   │   ├→ products
  │   │   ├→ download_tokens
  │   │   └→ license_keys
  │   └→ coupon_usages
  ├→ support_tickets
  └→ audit_logs

coupons ←→ coupon_usages
```

---

## Tables & Fields

### users

**Purpose**: User accounts (buyers, sellers, admins)

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role ENUM('buyer', 'seller', 'admin') NOT NULL DEFAULT 'buyer',
  stripe_customer_id VARCHAR(255),
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  verification_token VARCHAR(255),
  verification_token_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

### sellers

**Purpose**: Extended seller information and KYC status

```sql
CREATE TABLE sellers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  payout_account_id VARCHAR(255),
  kyc_status ENUM('draft', 'submitted', 'verified', 'rejected') DEFAULT 'draft',
  kyc_verification_date TIMESTAMPTZ,
  bank_account_info JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sellers_user_id ON sellers(user_id);
CREATE INDEX idx_sellers_kyc_status ON sellers(kyc_status);
```

### products

**Purpose**: Digital product listings

```sql
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES sellers(user_id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  short_desc VARCHAR(500),
  long_desc TEXT,
  description TEXT,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'USD',
  status ENUM('draft', 'pending', 'approved', 'live', 'archived') NOT NULL DEFAULT 'draft',
  category VARCHAR(100),
  tags TEXT[],
  files JSONB,
  preview_ref VARCHAR(500),
  license_type VARCHAR(50),
  max_downloads INTEGER,
  expiry_days INTEGER,
  is_featured BOOLEAN DEFAULT FALSE,
  rating NUMERIC(3, 2),
  review_count INTEGER DEFAULT 0,
  what_included TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_seller_id ON products(seller_id);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_slug ON products(slug);

-- Full-text search index
CREATE INDEX idx_products_search ON products USING GIN(
  to_tsvector('english', title || ' ' || COALESCE(short_desc, '') || ' ' || COALESCE(long_desc, ''))
);
```

### product_versions

**Purpose**: Audit trail and version history

```sql
CREATE TABLE product_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  changes_json JSONB,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_product_versions_product_id ON product_versions(product_id);
CREATE UNIQUE INDEX idx_product_versions_unique ON product_versions(product_id, version_number);
```

### orders

**Purpose**: Purchase orders and transactions

```sql
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number VARCHAR(50) NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'USD',
  status ENUM('pending', 'completed', 'failed', 'refunded', 'cancelled') NOT NULL DEFAULT 'pending',
  payment_provider VARCHAR(50) NOT NULL DEFAULT 'stripe',
  payment_provider_id VARCHAR(255),
  coupon_id UUID REFERENCES coupons(id),
  discount_amount NUMERIC(10, 2) DEFAULT 0,
  tax_amount NUMERIC(10, 2) DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_payment_provider_id ON orders(payment_provider_id);
CREATE INDEX idx_orders_created_at ON orders(created_at);
```

### order_items

**Purpose**: Individual items in an order

```sql
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  license_key_id UUID REFERENCES license_keys(id),
  download_token_ref UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);
```

### download_tokens

**Purpose**: Secure expiring download links

```sql
CREATE TABLE download_tokens (
  token VARCHAR(255) PRIMARY KEY,
  order_item_id UUID NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  max_uses INTEGER NOT NULL DEFAULT 5,
  used_count INTEGER NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  revoked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_used_at TIMESTAMPTZ
);

CREATE INDEX idx_download_tokens_order_item_id ON download_tokens(order_item_id);
CREATE INDEX idx_download_tokens_expires_at ON download_tokens(expires_at);
```

### license_keys

**Purpose**: Software license key management

```sql
CREATE TABLE license_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key VARCHAR(255) NOT NULL UNIQUE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  max_activations INTEGER NOT NULL DEFAULT 5,
  activations_count INTEGER NOT NULL DEFAULT 0 CHECK (activations_count >= 0),
  issued_for_order_id UUID REFERENCES orders(id),
  issued_to_user_id UUID REFERENCES users(id),
  status ENUM('active', 'inactive', 'revoked', 'expired') DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_license_keys_product_id ON license_keys(product_id);
CREATE INDEX idx_license_keys_key ON license_keys(key);
CREATE INDEX idx_license_keys_status ON license_keys(status);
```

### coupons

**Purpose**: Discount codes and campaigns

```sql
CREATE TABLE coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) NOT NULL UNIQUE,
  type ENUM('percent', 'fixed', 'free_trial') NOT NULL,
  value NUMERIC(10, 2) NOT NULL CHECK (value > 0),
  applies_to JSONB,  -- {type: 'global'|'product'|'category', target_ids: [...]}
  usage_limit_global INTEGER,
  usage_limit_per_user INTEGER DEFAULT 1,
  usage_count INTEGER DEFAULT 0,
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  min_order_amount NUMERIC(10, 2),
  combinable BOOLEAN DEFAULT FALSE,
  active BOOLEAN DEFAULT TRUE,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_coupons_code ON coupons(code);
CREATE INDEX idx_coupons_active ON coupons(active);
CREATE INDEX idx_coupons_start_date ON coupons(start_date);
CREATE INDEX idx_coupons_end_date ON coupons(end_date);
```

### coupon_usages

**Purpose**: Track coupon usage per user/order

```sql
CREATE TABLE coupon_usages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id UUID NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  order_id UUID REFERENCES orders(id),
  used_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_coupon_usages_coupon_id ON coupon_usages(coupon_id);
CREATE INDEX idx_coupon_usages_user_id ON coupon_usages(user_id);
CREATE INDEX idx_coupon_usages_order_id ON coupon_usages(order_id);
CREATE UNIQUE INDEX idx_coupon_usages_user_coupon ON coupon_usages(coupon_id, user_id);
```

### support_tickets

**Purpose**: Customer support ticket system

```sql
CREATE TABLE support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number VARCHAR(50) NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  order_id UUID REFERENCES orders(id),
  subject VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  status ENUM('open', 'pending', 'resolved', 'closed') NOT NULL DEFAULT 'open',
  assigned_to UUID REFERENCES users(id),
  priority ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE INDEX idx_support_tickets_user_id ON support_tickets(user_id);
CREATE INDEX idx_support_tickets_status ON support_tickets(status);
CREATE INDEX idx_support_tickets_assigned_to ON support_tickets(assigned_to);
CREATE INDEX idx_support_tickets_created_at ON support_tickets(created_at);
```

### support_ticket_messages

**Purpose**: Messages/replies in support tickets

```sql
CREATE TABLE support_ticket_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES users(id),
  message TEXT NOT NULL,
  attachments JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_support_ticket_messages_ticket_id ON support_ticket_messages(ticket_id);
```

### audit_logs

**Purpose**: Track admin and financial actions

```sql
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES users(id),
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(100) NOT NULL,
  resource_id VARCHAR(255),
  metadata JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_actor_user_id ON audit_logs(actor_user_id);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
```

### analytics_events

**Purpose**: Track user behavior and business metrics

```sql
CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  event_type VARCHAR(100) NOT NULL,
  event_category VARCHAR(50),
  payload JSONB,
  session_id VARCHAR(255),
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_analytics_events_user_id ON analytics_events(user_id);
CREATE INDEX idx_analytics_events_event_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_events_created_at ON analytics_events(created_at);
```

---

## Constraints & Rules

### Business Rules

1. **Product Uniqueness**: Slug must be unique globally
2. **Order Amounts**: Cannot be negative
3. **Download Tokens**: Cannot exceed max_uses
4. **License Keys**: Cannot exceed max_activations
5. **Coupons**: Only one coupon per order (unless combinable = true)
6. **Price Validation**: Price must be positive numeric(10,2)

### Referential Integrity

- Cascade delete: products → product_versions, order_items
- Set NULL: support_tickets.assigned_to if user deleted (admin reassignment)
- Restrict: orders.user_id (buyer cannot be deleted if active orders exist)

### Indexes for Performance

- Full-text search: products (title, short_desc, long_desc)
- Frequent queries: (user_id, status), (seller_id, status), (created_at)
- Analytics: event_type, created_at on analytics_events
- Payments: payment_provider_id, status on orders

---

## Migrations

Migrations are in `/database/migrations/` folder in order:

1. `001_initial_schema.sql` - All base tables
2. `002_create_indexes.sql` - Indexes and constraints
3. `003_add_audit_logging.sql` - Audit table
4. `004_add_analytics.sql` - Analytics table

Run with:
```bash
npm run migrate
```

---

## Sample Queries

### Top Products by Revenue (30 days)
```sql
SELECT 
  p.id, p.title, 
  COUNT(oi.id) as sales_count,
  SUM(oi.unit_price * oi.quantity) as revenue
FROM products p
JOIN order_items oi ON p.id = oi.product_id
JOIN orders o ON oi.order_id = o.id
WHERE o.created_at >= NOW() - INTERVAL '30 days'
  AND o.status = 'completed'
GROUP BY p.id, p.title
ORDER BY revenue DESC
LIMIT 10;
```

### Seller Earnings Report
```sql
SELECT 
  s.user_id,
  u.name,
  COUNT(DISTINCT o.id) as order_count,
  SUM(oi.unit_price * oi.quantity) as gross_revenue
FROM sellers s
JOIN users u ON s.user_id = u.id
LEFT JOIN products p ON s.user_id = p.seller_id
LEFT JOIN order_items oi ON p.id = oi.product_id
LEFT JOIN orders o ON oi.order_id = o.id AND o.status = 'completed'
WHERE s.kyc_status = 'verified'
GROUP BY s.user_id, u.name
ORDER BY gross_revenue DESC;
```

### Coupon Usage Report
```sql
SELECT 
  c.code,
  COUNT(cu.id) as times_used,
  SUM(CASE WHEN o.status = 'completed' THEN 1 ELSE 0 END) as successful_orders,
  SUM(o.discount_amount) as total_discount
FROM coupons c
LEFT JOIN coupon_usages cu ON c.id = cu.coupon_id
LEFT JOIN orders o ON cu.order_id = o.id
GROUP BY c.id, c.code
ORDER BY times_used DESC;
```

### Pending Products for Approval
```sql
SELECT 
  p.id, p.title, p.slug,
  u.name as seller_name, u.email,
  p.created_at,
  (NOW() - p.created_at)::text as waiting_time
FROM products p
JOIN sellers s ON p.seller_id = s.user_id
JOIN users u ON s.user_id = u.id
WHERE p.status = 'pending'
ORDER BY p.created_at ASC;
```
