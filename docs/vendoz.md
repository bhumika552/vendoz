# API Specification - Vendoz Digital Product Marketplace

## Overview

All API endpoints require authentication via JWT token (except auth endpoints and public catalog).

**Base URL**: `https://api.vendoz.com/api` (production) | `http://localhost:3000/api` (dev)

**Response Format**: JSON with standard envelope

```json~
{
  "success": true,
  "data": {},
  "error": null,
  "meta": { "page": 1, "limit": 20, "total": 100 }
}
```

---

## Authentication Endpoints

### POST /auth/signup
Create a new user account.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe",
  "role": "buyer"  // or "seller"
}
```

**Response** (201):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "buyer",
    "token": "jwt_token_here",
    "verificationRequired": true
  }
}
```

### POST /auth/login
Authenticate user and get JWT token.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "buyer",
    "token": "jwt_token_here"
  }
}
```

### POST /auth/verify-email
Verify email address with token.

**Request**:
```json
{
  "token": "verification_token_here"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": { "verified": true }
}
```

### POST /auth/forgot-password
Request password reset.

**Request**:
```json
{
  "email": "user@example.com"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": { "message": "Reset email sent" }
}
```

### POST /auth/reset-password
Reset password with token.

**Request**:
```json
{
  "token": "reset_token_here",
  "password": "newPassword123"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": { "message": "Password reset successful" }
}
```

### POST /auth/logout
Logout (invalidate token).

**Response** (200):
```json
{
  "success": true,
  "data": { "message": "Logged out" }
}
```

---

## User Management Endpoints

### GET /users/me
Get current user profile.

**Headers**: `Authorization: Bearer {token}`

**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "buyer",
    "stripeCustomerId": "cus_xxx",
    "isVerified": true,
    "createdAt": "2025-01-01T00:00:00Z",
    "updatedAt": "2025-01-02T00:00:00Z"
  }
}
```

### PUT /users/me
Update user profile.

**Request**:
```json
{
  "name": "Jane Doe",
  "email": "newemail@example.com"
}
```

**Response** (200): Updated user object

### PUT /users/me/password
Change password.

**Request**:
```json
{
  "currentPassword": "oldPassword123",
  "newPassword": "newPassword456"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": { "message": "Password updated" }
}
```

---

## Product Catalog Endpoints

### GET /products
List all approved products (public).

**Query Parameters**:
- `page` (default: 1)
- `limit` (default: 20, max: 100)
- `category` (filter by category)
- `search` (keyword search)
- `minPrice` (filter by min price)
- `maxPrice` (filter by max price)
- `sort` (options: newest, popular, price-asc, price-desc)
- `tags` (comma-separated)

**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "Advanced React Course",
      "slug": "advanced-react-course",
      "shortDesc": "Learn advanced React patterns",
      "longDesc": "Comprehensive React course...",
      "price": 49.99,
      "currency": "USD",
      "seller": {
        "id": "uuid",
        "name": "John Seller"
      },
      "rating": 4.8,
      "reviewCount": 127,
      "category": "courses",
      "tags": ["react", "javascript", "web-dev"],
      "isFeatured": true,
      "createdAt": "2025-01-01T00:00:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150
  }
}
```

### GET /products/:slug
Get product details.

**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Advanced React Course",
    "slug": "advanced-react-course",
    "shortDesc": "Learn advanced React patterns",
    "longDesc": "Comprehensive React course...",
    "description": "Full HTML description",
    "price": 49.99,
    "currency": "USD",
    "seller": {
      "id": "uuid",
      "name": "John Seller",
      "bio": "React expert"
    },
    "category": "courses",
    "tags": ["react", "javascript", "web-dev"],
    "files": [
      {
        "id": "uuid",
        "name": "course-videos.zip",
        "size": 2147483648,
        "type": "application/zip"
      }
    ],
    "preview": {
      "thumbnail": "https://cdn.example.com/preview.jpg",
      "videoUrl": "https://cdn.example.com/preview.mp4"
    },
    "licenseType": "personal-use",
    "maxDownloads": 5,
    "expiryDays": 30,
    "rating": 4.8,
    "reviewCount": 127,
    "isFeatured": true,
    "whatIncluded": ["Video lessons", "Source code", "Lifetime updates"],
    "createdAt": "2025-01-01T00:00:00Z"
  }
}
```

---

## Seller Product Management

### POST /products
Create new product (seller only).

**Headers**: `Authorization: Bearer {token}`

**Request**:
```json
{
  "title": "Advanced React Course",
  "shortDesc": "Learn advanced React patterns",
  "longDesc": "Comprehensive React course...",
  "price": 49.99,
  "currency": "USD",
  "category": "courses",
  "tags": ["react", "javascript"],
  "licenseType": "personal-use",
  "maxDownloads": 5,
  "expiryDays": 30,
  "whatIncluded": ["Video lessons", "Source code"]
}
```

**Response** (201):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Advanced React Course",
    "status": "draft",
    "createdAt": "2025-01-01T00:00:00Z"
  }
}
```

### PUT /products/:id
Update product (seller only).

**Request**: Same as POST (partial update allowed)

**Response** (200): Updated product

### POST /products/:id/upload
Upload files for product (seller only).

**Headers**: `Authorization: Bearer {token}`, `Content-Type: multipart/form-data`

**Request**: Form data with `files[]` array

**Response** (200):
```json
{
  "success": true,
  "data": {
    "files": [
      {
        "id": "uuid",
        "name": "course-videos.zip",
        "size": 2147483648,
        "url": "https://s3.example.com/products/uuid/course-videos.zip"
      }
    ]
  }
}
```

### GET /seller/products
List seller's products (seller only).

**Query**: `page`, `limit`, `status` (draft, pending, approved, live, archived)

**Response** (200): Array of products with status

### DELETE /products/:id
Delete product (seller only, draft status only).

**Response** (200):
```json
{
  "success": true,
  "data": { "message": "Product deleted" }
}
```

---

## Admin Product Management

### GET /admin/products/pending
List pending products for approval (admin only).

**Query**: `page`, `limit`, `sort`

**Response** (200): Array of products with seller info

### POST /admin/products/:id/approve
Approve product (admin only).

**Request**:
```json
{
  "feedback": "Product approved for publishing"
}
```

**Response** (200): Updated product with status = "live"

### POST /admin/products/:id/reject
Reject product (admin only).

**Request**:
```json
{
  "reason": "Product description is incomplete"
}
```

**Response** (200): Updated product with status = "draft"

---

## Shopping Cart Endpoints

### GET /cart
Get current user's cart.

**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "items": [
      {
        "id": "uuid",
        "product": {
          "id": "uuid",
          "title": "React Course",
          "price": 49.99,
          "currency": "USD"
        },
        "quantity": 1,
        "addedAt": "2025-01-01T00:00:00Z"
      }
    ],
    "subtotal": 49.99,
    "tax": 4.99,
    "discount": 0,
    "total": 54.98,
    "currency": "USD"
  }
}
```

### POST /cart
Add item to cart.

**Request**:
```json
{
  "productId": "uuid",
  "quantity": 1
}
```

**Response** (200): Updated cart

### DELETE /cart/:itemId
Remove item from cart.

**Response** (200): Updated cart

### POST /cart/clear
Clear entire cart.

**Response** (200):
```json
{
  "success": true,
  "data": { "message": "Cart cleared" }
}
```

---

## Coupon Validation

### POST /coupons/validate
Validate coupon code.

**Request**:
```json
{
  "code": "SUMMER20",
  "cartTotal": 99.99,
  "currency": "USD"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "code": "SUMMER20",
    "type": "percent",
    "value": 20,
    "discount": 19.99,
    "finalTotal": 79.99,
    "valid": true,
    "remainingUses": 95
  }
}
```

**Response** (400) - Invalid coupon:
```json
{
  "success": false,
  "error": "Coupon expired or invalid"
}
```

---

## Checkout & Orders

### POST /checkout
Create Stripe checkout session.

**Headers**: `Authorization: Bearer {token}`

**Request**:
```json
{
  "cartItems": [
    {
      "productId": "uuid",
      "quantity": 1,
      "price": 49.99
    }
  ],
  "couponCode": "SUMMER20",
  "billingEmail": "user@example.com"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "sessionId": "cs_test_xxx",
    "url": "https://checkout.stripe.com/pay/cs_test_xxx",
    "publicKey": "pk_test_xxx"
  }
}
```

### GET /orders
Get user's orders.

**Query**: `page`, `limit`, `status` (pending, completed, refunded, cancelled)

**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "orderNumber": "ORD-2025-001",
      "items": [
        {
          "productTitle": "React Course",
          "price": 49.99,
          "quantity": 1
        }
      ],
      "total": 54.98,
      "currency": "USD",
      "status": "completed",
      "paymentProvider": "stripe",
      "createdAt": "2025-01-01T00:00:00Z",
      "completedAt": "2025-01-01T00:01:00Z"
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 5 }
}
```

### GET /orders/:id
Get order details.

**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "orderNumber": "ORD-2025-001",
    "items": [
      {
        "id": "uuid",
        "productId": "uuid",
        "productTitle": "React Course",
        "price": 49.99,
        "licenseKey": "LIC-xxx",
        "downloadToken": "token-xxx"
      }
    ],
    "subtotal": 49.99,
    "tax": 4.99,
    "discount": 0,
    "total": 54.98,
    "currency": "USD",
    "status": "completed",
    "paymentProvider": "stripe",
    "paymentProviderId": "pi_xxx",
    "createdAt": "2025-01-01T00:00:00Z",
    "completedAt": "2025-01-01T00:01:00Z"
  }
}
```

### GET /orders/:id/downloads
Get download links for order items.

**Response** (200):
```json
{
  "success": true,
  "data": {
    "downloads": [
      {
        "productId": "uuid",
        "productTitle": "React Course",
        "downloadUrl": "https://api.vendoz.com/api/download/token-xxx",
        "expiresAt": "2025-02-01T00:00:00Z",
        "remainingDownloads": 4
      }
    ]
  }
}
```

### GET /download/:token
Download product file (validates token).

**Response** (302 - Redirect to signed S3 URL or 200 with file stream)

---

## Stripe Webhooks

### POST /webhooks/stripe
Handle Stripe events (public endpoint).

**Headers**: `Stripe-Signature: t=timestamp,v1=signature`

**Handles Events**:
- `payment_intent.succeeded`: Complete order, generate downloads
- `payment_intent.payment_failed`: Mark order as failed
- `charge.refunded`: Process refund, revoke access

**Response** (200):
```json
{
  "success": true,
  "data": { "received": true }
}
```

---

## Admin & Support Endpoints

### GET /admin/users
List all users (admin only).

**Query**: `page`, `limit`, `role` (buyer, seller, admin), `search`

**Response** (200): Array of users

### POST /admin/users/:id/suspend
Suspend user account (admin only).

**Request**:
```json
{
  "reason": "Violation of terms"
}
```

**Response** (200): Updated user

### POST /admin/users/:id/ban
Ban user (admin only).

**Response** (200): Updated user

### GET /admin/reports/sales
Generate sales report (admin only).

**Query**: `startDate`, `endDate`, `granularity` (daily, weekly, monthly)

**Response** (200):
```json
{
  "success": true,
  "data": {
    "period": "2025-01-01 to 2025-01-31",
    "totalRevenue": 10000,
    "totalOrders": 150,
    "averageOrderValue": 66.67,
    "refundRate": 0.05,
    "conversionRate": 0.12,
    "dailyBreakdown": [
      {
        "date": "2025-01-01",
        "revenue": 323.45,
        "orders": 5,
        "refunds": 0
      }
    ]
  }
}
```

### POST /support/tickets
Create support ticket.

**Request**:
```json
{
  "subject": "Download link expired",
  "description": "I cannot download my purchased course",
  "priority": "normal"
}
```

**Response** (201):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "ticketNumber": "TKT-2025-001",
    "status": "open",
    "createdAt": "2025-01-01T00:00:00Z"
  }
}
```

### GET /support/tickets
Get user's support tickets.

**Query**: `page`, `limit`, `status` (open, pending, resolved, closed)

**Response** (200): Array of tickets

### GET /support/tickets/:id
Get ticket details.

**Response** (200): Ticket with messages

### PUT /support/tickets/:id
Update ticket (add reply, change status).

**Request**:
```json
{
  "message": "I've regenerated your download link...",
  "status": "resolved"
}
```

**Response** (200): Updated ticket

---

## Error Responses

All error responses follow standard format:

```json
{
  "success": false,
  "data": null,
  "error": "Error message here",
  "code": "ERROR_CODE"
}
```

**Common Status Codes**:
- `400` Bad Request
- `401` Unauthorized
- `403` Forbidden
- `404` Not Found
- `409` Conflict (e.g., coupon already used)
- `422` Validation Error
- `429` Rate Limited
- `500` Server Error

---

## Rate Limiting

All endpoints are rate-limited:

- Auth endpoints: 5 requests per minute per IP
- API endpoints: 60 requests per minute per user
- Webhook endpoints: 1000 requests per minute

**Headers**: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

---

## Authentication

All protected endpoints require JWT token in header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

JWT contains claims:
- `sub`: user ID
- `email`: user email
- `role`: user role
- `iat`: issued at
- `exp`: expiration (24 hours)

---

## Pagination

All list endpoints support pagination:

**Query Parameters**:
- `page` (default: 1, min: 1)
- `limit` (default: 20, min: 1, max: 100)

**Response Meta**:
```json
{
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 245,
    "pages": 13
  }
}
```

---

## Versioning

API version: `v1`

Versions will be supported for minimum 12 months after new version release.
