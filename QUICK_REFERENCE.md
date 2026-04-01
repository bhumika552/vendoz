# Quick Reference Card - Vendoz

## 📍 File Locations

### Core Documentation
```
README.md                          Main project overview
DOCUMENTATION_INDEX.md             This guide (start here)
SUBMISSION.md                      Project handoff summary
```

### Detailed Documentation
```
docs/API_SPECIFICATION.md          42 REST API endpoints
docs/ARCHITECTURE.md               System design & data flows
docs/DEVELOPMENT_GUIDE.md          Local setup & conventions
docs/TESTING_PLAN.md               QA strategy & test cases
docs/DEPLOYMENT_GUIDE.md           Production operations
database/SCHEMA.md                 Database reference
```

### Configuration
```
backend/.env.example               Backend environment template
frontend/.env.example              Frontend environment template
docker-compose.yml                 Local development services
backend/tsconfig.json              TypeScript config
frontend/tsconfig.json             Next.js TypeScript config
backend/package.json               Backend dependencies
frontend/package.json              Frontend dependencies
```

### Database
```
database/migrations/001_initial_schema.sql     Core tables
database/migrations/002_add_indexes.sql        Performance indexes
database/SCHEMA.md                             Schema reference
```

---

## 🚀 Getting Started (5 min)

```bash
# 1. Start services
docker-compose up -d

# 2. Backend setup
cd backend
npm install
cp .env.example .env
npm run migrate
npm run dev

# 3. Frontend setup (new terminal)
cd frontend
npm install
cp .env.example .env
npm run dev

# Open http://localhost:3001
```

---

## 📚 Documentation Guide

| Need | See | Time |
|------|-----|------|
| Project overview | README.md | 5 min |
| Architecture & design | docs/ARCHITECTURE.md | 15 min |
| API endpoints | docs/API_SPECIFICATION.md | 20 min |
| Database schema | database/SCHEMA.md | 10 min |
| Local development | docs/DEVELOPMENT_GUIDE.md | 15 min |
| Testing strategy | docs/TESTING_PLAN.md | 15 min |
| Production deployment | docs/DEPLOYMENT_GUIDE.md | 20 min |
| Project handoff | SUBMISSION.md | 10 min |

---

## 📊 Project Stats at a Glance

| Metric | Value |
|--------|-------|
| Documentation pages | 1000+ |
| API endpoints | 42 |
| Database tables | 14 |
| Development timeline | 6 weeks |
| Test coverage target | 80%+ |
| Uptime target | 99.9% |
| Response time target (p95) | < 500ms |

---

## 🔑 Key Technologies

### Frontend
- Next.js 14+, React 18+, TypeScript
- Tailwind CSS, Zustand, Axios

### Backend
- NestJS 10+, Node.js 18+, TypeScript
- TypeORM, PostgreSQL, Redis

### Infrastructure
- AWS (S3, RDS, ECS), Docker, Stripe, SendGrid

---

## 📅 Development Timeline

| Week | Focus | Key Deliverables |
|------|-------|------------------|
| 0 | Setup | Infrastructure, domains, accounts |
| 1 | Auth | User management, JWT, email verification |
| 2 | Products | CRUD, storage, seller dashboard |
| 3 | Payments | Cart, Stripe, orders, downloads |
| 4 | Features | Coupons, support, admin dashboard |
| 5 | QA | Tests, security, performance |
| 6 | Launch | Production deployment, monitoring |

---

## 🎯 API Endpoints (42 Total)

### By Category
- Auth: 6 endpoints
- Users: 3 endpoints
- Products: 11 endpoints
- Orders/Checkout: 9 endpoints
- Coupons: 3 endpoints
- Downloads: 4 endpoints
- Support: 3 endpoints
- Admin: 4 endpoints
- Others: 2 endpoints

### Critical Endpoints
```
POST   /api/auth/signup                  User registration
POST   /api/auth/login                   User authentication
POST   /api/products/:id/upload          File upload (seller)
POST   /api/checkout                     Create payment session
POST   /api/webhooks/stripe              Webhook handler
GET    /api/download/:token              Secure file download
```

---

## 💾 Database Tables (14)

```
Users:           users, sellers
Products:        products, product_versions
Orders:          orders, order_items
Downloads:       download_tokens, license_keys
Promotions:      coupons, coupon_usages
Support:         support_tickets, support_ticket_messages
Analytics:       analytics_events, audit_logs
```

---

## 🧪 Testing

```bash
npm run test                       # Unit tests
npm run test:cov                   # Coverage report
npm run test:integration           # Integration tests
npm run test:e2e                   # E2E tests
```

---

## 🚀 Commands

### Backend
```bash
npm run dev                        # Development server
npm run build                      # Production build
npm run migrate                    # Database migrations
npm run seed                       # Test data
npm run lint                       # ESLint
npm run test                       # Unit tests
```

### Frontend
```bash
npm run dev                        # Development server
npm run build                      # Production build
npm run lint                       # ESLint
npm run type-check                 # TypeScript check
npm run test                       # Jest tests
```

---

## 🔐 Security Checklist

- [x] JWT authentication (24h expiry)
- [x] Bcrypt password hashing
- [x] HTTPS/TLS enforcement
- [x] Rate limiting on auth endpoints
- [x] Account lockout mechanism
- [x] Stripe Checkout (PCI compliant)
- [x] Webhook signature verification
- [x] SQL injection prevention
- [x] CSRF protection
- [x] File upload validation
- [x] Audit logging
- [x] Secrets management

---

## 📈 Performance Targets

| Metric | Target |
|--------|--------|
| API Response (p95) | < 500ms |
| Page Load | < 2.5s |
| Database Query | < 100ms |
| Concurrent Users | 300+ |
| Uptime | 99.9% |

---

## ⚠️ Important Notes

1. **Environment Setup**: Copy `.env.example` to `.env` before starting
2. **Database**: Migrations run automatically on startup
3. **Stripe**: Use test keys during development
4. **Email**: MailHog available at http://localhost:8025
5. **Redis**: Required for caching and queues

---

## 🆘 Common Commands

### First Time Setup
```bash
git clone <repo>
cd Vendoz
docker-compose up -d
cd backend && npm install && npm run migrate
cd ../frontend && npm install
npm run dev  # in both terminals
```

### Database Reset
```bash
npm run migrate:revert
npm run migrate
npm run seed
```

### View Logs
```bash
docker-compose logs postgres
docker-compose logs redis
npm run dev  # with LOG_LEVEL=debug
```

### Stop Services
```bash
docker-compose down
```

---

## 📞 Quick Help

| Question | Answer |
|----------|--------|
| Where's the API spec? | docs/API_SPECIFICATION.md |
| How do I run tests? | npm run test |
| Where are migrations? | database/migrations/ |
| How to deploy? | docs/DEPLOYMENT_GUIDE.md |
| Database schema? | database/SCHEMA.md |
| Local setup? | docs/DEVELOPMENT_GUIDE.md |
| Architecture? | docs/ARCHITECTURE.md |

---

## 📋 Checklist: Before Writing Code

- [ ] Read README.md (5 min)
- [ ] Review ARCHITECTURE.md (15 min)
- [ ] Check API_SPECIFICATION.md (20 min)
- [ ] Look at SCHEMA.md (10 min)
- [ ] Setup local environment (5 min)
- [ ] Run migrations successfully
- [ ] Access http://localhost:3001
- [ ] Review coding standards in DEVELOPMENT_GUIDE.md

---

**Ready to start? Begin with README.md, then follow the Development Guide!**

**For detailed information on any topic, refer to the full documentation in the `/docs` folder.**
