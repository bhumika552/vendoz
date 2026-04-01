-- Full-text search index migration

-- Add full-text search capability for products
-- This allows fast keyword searching across title, descriptions
CREATE INDEX IF NOT EXISTS idx_products_search 
ON products USING GIN(
  to_tsvector('english', 
    COALESCE(title, '') || ' ' || 
    COALESCE(short_desc, '') || ' ' || 
    COALESCE(long_desc, '') || ' ' || 
    array_to_string(COALESCE(tags, '{}'), ' ')
  )
);

-- Partial index for live products (most common query)
CREATE INDEX IF NOT EXISTS idx_products_live_search 
ON products USING GIN(
  to_tsvector('english', 
    COALESCE(title, '') || ' ' || 
    COALESCE(short_desc, '')
  )
) WHERE status = 'live';

-- Composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_products_seller_status 
ON products(seller_id, status) 
WHERE status != 'archived';

CREATE INDEX IF NOT EXISTS idx_orders_user_completed 
ON orders(user_id, completed_at) 
WHERE status = 'completed';

CREATE INDEX IF NOT EXISTS idx_analytics_time_range 
ON analytics_events(created_at DESC) 
WHERE created_at >= CURRENT_DATE - INTERVAL '90 days';

-- Foreign key constraint update (ensure referential integrity)
ALTER TABLE orders 
ADD CONSTRAINT fk_orders_coupon_id 
FOREIGN KEY (coupon_id) 
REFERENCES coupons(id) ON DELETE SET NULL;

ALTER TABLE order_items 
ADD CONSTRAINT fk_order_items_license_key_id 
FOREIGN KEY (license_key_id) 
REFERENCES license_keys(id) ON DELETE SET NULL;
