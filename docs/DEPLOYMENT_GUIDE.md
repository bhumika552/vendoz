# Deployment & Operations Guide - Vendoz

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CDN (CloudFront)                      │
│              (Static assets, product previews, downloads)    │
└────────┬────────────────────────────────────────────────────┘
         │
┌────────┴───────────────────────────────────────────────────┐
│                      Load Balancer (ALB)                    │
│                   (HTTPS, rate limiting)                    │
└────────┬───────────────────────────────────────────────────┘
         │
    ┌────┴────┬─────────┬─────────┐
    │          │         │         │
┌───▼───┐ ┌───▼───┐ ┌───▼───┐ ┌──▼────┐
│ API-1 │ │ API-2 │ │ API-3 │ │ API-N │  (NestJS containers)
│ Port  │ │ Port  │ │ Port  │ │ Port  │  (Auto-scaling)
│ 3000  │ │ 3000  │ │ 3000  │ │ 3000  │
└───┬───┘ └───┬───┘ └───┬───┘ └──┬────┘
    │         │         │        │
    └─────────┼─────────┼────────┘
              │         │
    ┌─────────┴─────────┘
    │
    ├──→ PostgreSQL (Primary) ←──┐
    │    (Primary DB)             │ Replication
    │                             │
    ├──→ PostgreSQL (Replica)  ←──┘
    │    (Read replica)
    │
    ├──→ Redis Cluster
    │    (Cache, sessions, queue)
    │
    └──→ S3 (Product files)
         CloudFront (Distribution)
```

## Environments

### Development
- Localhost/VPC
- Docker Compose (Postgres, Redis, S3 mock)
- Stripe test mode
- Email: Mailhog

### Staging
- AWS EC2 instance or ECS
- Production-like setup
- Stripe test mode
- SendGrid sandbox

### Production
- Multi-region deployment
- Auto-scaling
- CDN for static assets
- Stripe live mode
- SendGrid production account

---

## Pre-Deployment Checklist

### Code Quality
- [ ] All tests passing (100%)
- [ ] Zero critical linting warnings
- [ ] Code review completed
- [ ] Security audit passed

### Infrastructure
- [ ] Database backups tested
- [ ] SSL/TLS certificates valid
- [ ] DNS records configured
- [ ] CDN configured

### Configuration
- [ ] All environment variables set
- [ ] Secrets stored in Vault
- [ ] Logging configured
- [ ] Monitoring alerts set

### Security
- [ ] OWASP checklist passed
- [ ] Dependencies audit passed
- [ ] Secrets not in code
- [ ] Rate limiting configured

### Documentation
- [ ] README updated
- [ ] Deployment steps documented
- [ ] Rollback procedure documented
- [ ] Incident playbook ready

---

## Deployment Steps

### 1. Database Migration (Zero-Downtime)

```bash
# Connect to production database
psql -h prod-db.example.com -U vendoz -d vendoz

# Run migrations
npm run migrate --env production

# Verify
SELECT * FROM pg_migrations ORDER BY executed_at DESC LIMIT 1;

# Rollback if needed
npm run migrate:revert --env production
```

### 2. Build Backend

```bash
# Build NestJS application
cd backend
npm run build

# Output: dist/ directory with compiled JavaScript

# Optional: Run security scan
npm audit
snyk test
```

### 3. Build Frontend

```bash
cd frontend
npm run build

# Output: .next/ directory (optimized)

# Export static pages (if using SSG)
npm run export
```

### 4. Deploy to Production

#### Option A: Docker + ECS

```bash
# Build Docker image
docker build -t vendoz-api:v1.0.0 -f backend/Dockerfile backend/

# Tag for ECR
docker tag vendoz-api:v1.0.0 123456789.dkr.ecr.us-east-1.amazonaws.com/vendoz-api:v1.0.0

# Push to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 123456789.dkr.ecr.us-east-1.amazonaws.com
docker push 123456789.dkr.ecr.us-east-1.amazonaws.com/vendoz-api:v1.0.0

# Update ECS task definition
aws ecs update-service --cluster vendoz-prod --service vendoz-api-service --force-new-deployment

# Monitor deployment
aws ecs describe-services --cluster vendoz-prod --services vendoz-api-service --query 'services[0].deployments'
```

#### Option B: Traditional Server

```bash
# SSH into production server
ssh ubuntu@api.vendoz.com

# Clone latest code
cd /home/vendoz
git pull origin main
git checkout v1.0.0

# Install dependencies
npm ci --production

# Build
npm run build

# Restart service
sudo systemctl restart vendoz-api

# Check status
sudo systemctl status vendoz-api
```

### 5. Deploy Frontend

```bash
# Deploy to Vercel (recommended for Next.js)
vercel --prod

# Or deploy to S3 + CloudFront
aws s3 sync frontend/.next/static s3://vendoz-frontend/static/
aws cloudfront create-invalidation --distribution-id E123456 --paths "/*"
```

### 6. Health Check

```bash
# API endpoint
curl https://api.vendoz.com/health
# Expected: { "status": "healthy", "uptime": ... }

# Database
curl https://api.vendoz.com/health/db
# Expected: { "status": "connected" }

# Redis
curl https://api.vendoz.com/health/redis
# Expected: { "status": "connected" }

# Payment gateway
curl https://api.vendoz.com/health/stripe
# Expected: { "status": "connected" }
```

---

## Monitoring & Alerting

### Key Metrics to Monitor

```
API Performance:
- Response time (p50, p95, p99)
- Error rate
- Request count
- Latency by endpoint

Database:
- Connection count
- Query execution time
- Slow queries
- Disk space usage
- Replication lag

Infrastructure:
- CPU usage
- Memory usage
- Disk usage
- Network I/O

Application:
- Background job queue depth
- Failed job count
- Webhook processing time
- Stripe API errors
```

### Alert Thresholds

| Metric | Threshold | Action |
|--------|-----------|--------|
| API Error Rate | > 1% | Page engineer |
| Response Time (p95) | > 1000ms | Investigate |
| Database CPU | > 80% | Scale up |
| Memory | > 85% | Scale up |
| Disk Space | < 10% | Clean up logs |
| Queue Depth | > 1000 | Scale workers |
| Payment Failures | Any | Page engineer |
| Webhook Delays | > 5 min | Page engineer |

### Monitoring Tools

- **Application**: Sentry (error tracking)
- **Infrastructure**: CloudWatch or Datadog
- **Database**: AWS RDS monitoring
- **CDN**: CloudFront metrics
- **Custom**: Prometheus + Grafana

---

## Logging Strategy

### Log Levels

```
ERROR:    Payment failures, auth errors, database errors
WARN:     Slow queries, high memory, rate limit hits
INFO:     Request/response, user actions, system events
DEBUG:    Detailed flow, variable values
TRACE:    Every line executed (dev only)
```

### Log Format

```json
{
  "timestamp": "2025-01-15T10:30:45.123Z",
  "level": "INFO",
  "service": "api",
  "request_id": "req-12345",
  "user_id": "user-uuid",
  "action": "product.created",
  "duration_ms": 234,
  "status": 201,
  "message": "Product created successfully"
}
```

### Log Aggregation

```bash
# ELK Stack (Elasticsearch, Logstash, Kibana)
# or
# AWS CloudWatch Logs
# or
# Datadog

# Centralized logging allows:
- Full-text search
- Historical analysis
- Alert on log patterns
- Performance trending
```

---

## Backups & Recovery

### Database Backups

```bash
# Daily automated snapshots
# Retention: 30 days

# Manual backup (before major changes)
pg_dump -h prod-db.example.com -U vendoz vendoz > vendoz_backup_$(date +%Y%m%d).sql

# Restore from backup
psql -h prod-db.example.com -U vendoz vendoz < vendoz_backup_20250115.sql

# Test restore monthly
```

### File Storage Backups

```bash
# S3 versioning enabled
# Lifecycle policy: Move to Glacier after 90 days

# Cross-region replication
aws s3api put-bucket-replication \
  --bucket vendoz-prod \
  --replication-configuration file://replication.json
```

### Configuration Backups

```bash
# Backup environment variables
aws secretsmanager get-secret-value --secret-id vendoz/prod/env > env_backup.json

# Backup database schema
pg_dump -s -h prod-db.example.com -U vendoz vendoz > schema_backup.sql
```

### Recovery Procedures

**Scenario: Database corruption**
1. Alert team
2. Switch to read replica (if available)
3. Restore from latest clean backup
4. Verify data integrity
5. Monitor for issues
6. Document incident

**Scenario: Data deletion**
1. Check S3 versions
2. Restore from backup
3. Use transaction logs for point-in-time recovery
4. Notify affected users

---

## Rollback Procedure

### If Deployment Fails

```bash
# For ECS deployment
aws ecs update-service \
  --cluster vendoz-prod \
  --service vendoz-api-service \
  --task-definition vendoz-api:previousVersion \
  --force-new-deployment

# Monitor rollback
aws ecs describe-services --cluster vendoz-prod --services vendoz-api-service
```

### Database Rollback

```bash
# If migrations caused issues
npm run migrate:revert --env production

# Verify
npm run migrate:status --env production
```

### Frontend Rollback

```bash
# For Vercel
vercel rollback

# For S3 + CloudFront
# Revert to previous S3 version or redeploy
```

---

## Scaling Strategy

### Horizontal Scaling (Add servers)

**When to scale up**:
- CPU > 70% sustained
- Memory > 75%
- Queue depth > 500 jobs
- Response time p95 > 1000ms

```bash
# Auto-scaling group update
aws autoscaling set-desired-capacity \
  --auto-scaling-group-name vendoz-api-asg \
  --desired-capacity 5
```

### Vertical Scaling (Upgrade instance)

**When to scale up**:
- Database cannot handle query load
- Redis memory exhausted

```bash
# Database upgrade (zero-downtime)
# Promoted read replica to primary during maintenance window

# Redis cluster expansion
redis-cli cluster addslots [slot-numbers]
```

### Database Optimization

```sql
-- Query optimization
EXPLAIN ANALYZE SELECT * FROM products WHERE status = 'live' LIMIT 20;

-- Index creation
CREATE INDEX idx_products_status_live ON products(status) WHERE status = 'live';

-- Partitioning by date (for large analytics table)
CREATE TABLE analytics_2025_01 PARTITION OF analytics_events
  FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');
```

---

## Security Hardening for Production

### Network Security

```bash
# Enable security group restrictions
# - Only allow HTTPS (443)
# - SSH (22) from admin IPs only
# - Database (5432) only from app servers
# - Redis (6379) only from app servers

aws ec2 authorize-security-group-ingress \
  --group-id sg-12345 \
  --protocol tcp \
  --port 443 \
  --cidr 0.0.0.0/0
```

### SSL/TLS

```bash
# Certificate renewal (automated with Let's Encrypt)
# Certificate pinning for mobile apps
# HSTS headers enabled

# Force HTTPS redirect
curl -I https://api.vendoz.com
# Expected: Strict-Transport-Security: max-age=31536000
```

### Secrets Management

```bash
# Store in AWS Secrets Manager (not in code)
aws secretsmanager create-secret \
  --name vendoz/prod/stripe \
  --secret-string "{\"key\":\"sk_live_xxx\"}"

# Rotate secrets every 90 days
aws secretsmanager rotate-secret --secret-id vendoz/prod/stripe
```

### DDoS Protection

```bash
# AWS WAF rules
# Rate limiting on API endpoints
# CloudFront DDoS protection
# Geo-blocking if needed

aws wafv2 create-web-acl \
  --name vendoz-waf \
  --scope REGIONAL \
  --rules file://waf-rules.json
```

---

## Incident Response

### Incident Severity Levels

**Critical**: Payment processing down, data breach
**High**: API down, database unavailable
**Medium**: High latency, partial feature failure
**Low**: Minor UI issue, non-critical feature down

### Incident Response Steps

1. **Detect**: Monitoring alerts
2. **Alert**: Page on-call engineer
3. **Respond**: Investigate, identify cause
4. **Mitigate**: Implement temporary fix or rollback
5. **Resolve**: Permanent fix, deploy
6. **Review**: Post-mortem, action items

### Escalation Path

```
On-Call Engineer (15 min)
    ↓
Engineering Lead (5 min)
    ↓
CTO / VP Engineering (5 min)
    ↓
CEO (customer communication)
```

### Communication Template

```
[INCIDENT #123] Payment Processing Down
Severity: Critical
Status: Investigating

Start Time: 2025-01-15 14:30 UTC
Affected: Stripe payments, checkout

Current: Investigating database connections
ETA: 30 minutes

Updates: Every 5 minutes to this channel
```

---

## Maintenance Windows

### Scheduled Maintenance

- Database backups: Daily 2-4 AM UTC
- Log rotation: Daily 1 AM UTC
- Security patches: First Tuesday of month
- Performance optimization: Quarterly

### Communication

```
Users notified 7 days before major maintenance
Status page updated: status.vendoz.com
Expected downtime: < 15 minutes
```

---

## Disaster Recovery Plan

### RTO (Recovery Time Objective): 1 hour
### RPO (Recovery Point Objective): 15 minutes

### Critical Systems to Restore

1. **Payment Processing** (Stripe integration)
   - Failover: Secondary Stripe account
   - Data: All orders recoverable from DB backups

2. **User Accounts**
   - Failover: PostgreSQL replicas
   - Data: Daily backups

3. **Product Files**
   - Failover: S3 cross-region replication
   - Data: Versioning enabled

### Disaster Scenarios

**Scenario: Primary region AWS outage**
1. Detect: CloudWatch alarms
2. Failover: Switch to secondary region
3. DNS update: Route53 failover (automatic)
4. Verify: All systems operational
5. Notify: Users

**Scenario: Database corruption**
1. Detect: Data integrity checks
2. Restore: From backup to point-in-time
3. Verify: Compare with replicas
4. Resume: Redirect traffic

---

## Performance Optimization

### Before Going to Production

```bash
# Frontend bundle size
npm run build
# Output analysis in .next/analyze

# API response time
npm run bench

# Database query optimization
EXPLAIN ANALYZE on top 10 queries
```

### After Launch

```bash
# Monitor and optimize continuously
- Weekly performance reviews
- Identify slow endpoints
- Add indexes where needed
- Cache frequently accessed data
- Update stale data more efficiently
```

---

## Version Management

```
Production: v1.2.3 (stable)
Staging: v1.3.0-rc1 (release candidate)
Development: main (latest)

Tagging: git tag v1.2.3 && git push --tags
```

---

## Runbooks

### Add New Feature to Production

1. Feature branch from develop
2. Code review & tests
3. Merge to develop
4. QA testing in staging
5. Merge to main
6. Tag release: v1.x.x
7. Build & test
8. Deploy to production
9. Monitor for issues
10. Post-mortem if needed

### Emergency Database Scaling

1. Create read replica
2. Switch read traffic to replica
3. Upgrade primary instance type
4. Test connections
5. Resume all traffic

### SSL Certificate Renewal

```bash
# Automated with Let's Encrypt
sudo certbot renew --dry-run

# Manual if needed
sudo certbot certonly --manual -d api.vendoz.com
```
