# Staging Deployment Guide - Step by Step

**Date**: October 10, 2025  
**Purpose**: Deploy Otto Backend to Fly.io staging environment  
**Time Required**: 45-60 minutes  
**Prerequisites**: Fly.io account, AWS account, Sentry account

---

## 📋 Prerequisites Checklist

Before starting, ensure you have:

- [ ] Fly.io CLI installed (`brew install flyctl` or `curl -L https://fly.io/install.sh | sh`)
- [ ] Fly.io account created (fly.io/signup)
- [ ] Logged into Fly.io (`fly auth login`)
- [ ] AWS account with admin access
- [ ] Sentry account (sentry.io/signup)
- [ ] Database connection string (PostgreSQL)
- [ ] Redis connection string (Upstash or Fly Redis)

---

## 🗄️ Step 1: Database Migration (10 minutes)

### Check Current Migration Status

```bash
cd /Users/tusharmehrotra/Documents/ottoai-workspace/ottoai-backend/services/dashboard

# Check current database revision
alembic current

# Should show: 002_add_performance_indexes (or earlier)
```

### Run Migration

```bash
# Preview what will be created (optional)
alembic upgrade 003_ai_models --sql

# Apply migration
alembic upgrade head

# Verify tables created
alembic current
# Should show: 003_ai_models (head)
```

### Verify Tables Exist

```bash
# Connect to database and check
psql "$DATABASE_URL" -c "\dt" | grep -E "(call_transcripts|call_analysis|rag_documents|rag_queries|followup_drafts|personal_clone_jobs|audit_logs)"

# Expected output: 7 new tables listed
```

**✅ Checkpoint**: You should see 7 new tables in your database.

---

## ☁️ Step 2: Set Up AWS S3 Bucket (15 minutes)

### Option A: AWS Console (Recommended for first time)

1. **Go to AWS S3 Console**: https://console.aws.amazon.com/s3

2. **Create Bucket**:
   - Click "Create bucket"
   - Bucket name: `otto-documents-staging`
   - Region: `us-east-1` (or your preferred region)
   - Block all public access: ✅ **ON** (keep private)
   - Versioning: Optional (recommended)
   - Encryption: Enable SSE-S3 (default)
   - Click "Create bucket"

3. **Create IAM User for Otto**:
   - Go to IAM Console: https://console.aws.amazon.com/iam
   - Click "Users" → "Create user"
   - Username: `otto-s3-staging`
   - Click "Next"

4. **Attach Permissions**:
   - Select "Attach policies directly"
   - Search for "AmazonS3FullAccess"
   - Check the box
   - Click "Next" → "Create user"

5. **Create Access Keys**:
   - Click the user you just created
   - Click "Security credentials" tab
   - Scroll to "Access keys"
   - Click "Create access key"
   - Choose "Application running outside AWS"
   - Click "Create access key"
   - **📝 SAVE THESE** (you won't see them again):
     - Access Key ID: `AKIA...`
     - Secret Access Key: `...`

### Option B: AWS CLI (For power users)

```bash
# Create bucket
aws s3 mb s3://otto-documents-staging --region us-east-1

# Create IAM user
aws iam create-user --user-name otto-s3-staging

# Attach S3 full access policy
aws iam attach-user-policy \
    --user-name otto-s3-staging \
    --policy-arn arn:aws:iam::aws:policy/AmazonS3FullAccess

# Create access key
aws iam create-access-key --user-name otto-s3-staging

# Save the output (Access Key ID and Secret Access Key)
```

### Test S3 Access

```bash
# Export credentials (temporary)
export AWS_ACCESS_KEY_ID="AKIA..."
export AWS_SECRET_ACCESS_KEY="..."

# Test upload
echo "test" > test.txt
aws s3 cp test.txt s3://otto-documents-staging/test.txt

# Test download
aws s3 cp s3://otto-documents-staging/test.txt test-download.txt

# Cleanup
aws s3 rm s3://otto-documents-staging/test.txt
rm test.txt test-download.txt
```

**✅ Checkpoint**: You should have AWS credentials that work with S3.

---

## 🚨 Step 3: Set Up Sentry (5 minutes)

### Create Sentry Project

1. **Go to Sentry**: https://sentry.io
2. **Sign Up or Login**
3. **Create Organization** (if first time):
   - Name: "Otto AI"
   - Click "Create Organization"

4. **Create Project**:
   - Platform: **Python** → **FastAPI**
   - Project name: `otto-backend-staging`
   - Click "Create Project"

5. **Copy DSN**:
   - You'll see: "Configure your SDK"
   - Copy the DSN: `https://abc123@o123456.ingest.sentry.io/7654321`
   - **📝 SAVE THIS**: You'll need it for Fly.io secrets

### Test Sentry (Optional)

```bash
# Install Sentry CLI (optional)
curl -sL https://sentry.io/get-cli/ | bash

# Test DSN
sentry-cli info --auth-token YOUR_AUTH_TOKEN
```

**✅ Checkpoint**: You have your Sentry DSN saved.

---

## 🚀 Step 4: Configure Fly.io Secrets (10 minutes)

### Set All Required Secrets

```bash
cd /Users/tusharmehrotra/Documents/ottoai-workspace/ottoai-backend/services/dashboard

# Database & Redis
fly secrets set DATABASE_URL="postgresql://user:pass@host:5432/otto_staging"
fly secrets set REDIS_URL="redis://default:password@host:6379"

# Clerk Auth
fly secrets set CLERK_SECRET_KEY="sk_test_..."
fly secrets set CLERK_API_URL="https://api.clerk.com/v1"

# AWS S3
fly secrets set AWS_ACCESS_KEY_ID="AKIA..."
fly secrets set AWS_SECRET_ACCESS_KEY="..."
fly secrets set AWS_REGION="us-east-1"
fly secrets set S3_BUCKET="otto-documents-staging"

# Sentry
fly secrets set SENTRY_DSN="https://abc123@o123456.ingest.sentry.io/7654321"
fly secrets set SENTRY_TRACES_SAMPLE_RATE="0.1"

# UWC (Leave empty for now - will configure when credentials arrive)
fly secrets set UWC_BASE_URL="https://uwc-staging.example.com"
fly secrets set UWC_API_KEY=""
fly secrets set UWC_HMAC_SECRET=""

# UWC Feature Flags (Start with all disabled)
fly secrets set ENABLE_UWC_RAG="false"
fly secrets set ENABLE_UWC_ASR="false"
fly secrets set ENABLE_UWC_TRAINING="false"
fly secrets set ENABLE_UWC_FOLLOWUPS="false"

# Environment
fly secrets set ENVIRONMENT="staging"
fly secrets set LOG_LEVEL="INFO"
```

### Verify Secrets Set

```bash
fly secrets list

# Expected output: List of all secrets (values hidden)
```

**✅ Checkpoint**: All secrets configured in Fly.io.

---

## 🚀 Step 5: Deploy to Fly.io (10 minutes)

### First-Time Deployment

```bash
cd /Users/tusharmehrotra/Documents/ottoai-workspace/ottoai-backend/services/dashboard

# Initialize Fly app (if not done)
fly launch --no-deploy

# Follow prompts:
# - App name: otto-backend-staging
# - Region: Choose closest to you
# - PostgreSQL: Skip (using external)
# - Redis: Skip (using external)

# Deploy
fly deploy

# This will:
# 1. Build Docker image
# 2. Push to Fly.io registry
# 3. Deploy to staging
# 4. Health check
# 5. Start serving traffic
```

### Subsequent Deployments

```bash
# Just run deploy (much faster)
fly deploy

# Or use the deployment script
./deploy_staging.sh
```

### Check Deployment Status

```bash
# Check app status
fly status

# View logs
fly logs

# Check health
curl https://otto-backend-staging.fly.dev/health
```

**✅ Checkpoint**: Backend deployed and returning healthy status.

---

## 🧪 Step 6: Smoke Test Endpoints (10 minutes)

### Get Test JWT Token

```bash
# Option 1: From Clerk Dashboard
# 1. Go to https://dashboard.clerk.com
# 2. Select your application
# 3. Go to "Users" → Click test user
# 4. Copy "Session token" from user details

# Option 2: From your frontend (if running)
# 1. Login to frontend
# 2. Open browser DevTools → Console
# 3. Run: localStorage.getItem('auth_token')
# 4. Copy the token
```

### Test in Postman

1. **Open Postman**
2. **Select "Staging" environment** (top-right dropdown)
3. **Update variables**:
   - `BASE_URL`: `https://otto-backend-staging.fly.dev`
   - `JWT_TOKEN`: Paste your Clerk token
4. **Test endpoints**:
   - Health Check (should work without token)
   - Get Company Details (needs token)
   - Ask Otto Query (needs token)

### Test with curl

```bash
# Set your token
export TOKEN="eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..."

# Test health (no auth)
curl https://otto-backend-staging.fly.dev/health

# Expected: {"status": "healthy", "checks": {...}}

# Test Ask Otto (with auth)
curl -X POST https://otto-backend-staging.fly.dev/api/v1/rag/query \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"query": "What should I focus on today?"}'

# Expected: {"answer": "...", "citations": [...]}

# Test metrics endpoint (no auth)
curl https://otto-backend-staging.fly.dev/metrics

# Expected: Prometheus metrics (long text output)
```

**✅ Checkpoint**: All tested endpoints return expected responses.

---

## 📊 Step 7: Set Up Grafana (15 minutes)

### Option A: Grafana Cloud (Recommended)

1. **Sign up**: https://grafana.com/auth/sign-up/create-user
2. **Create free instance**: 
   - Instance name: `otto-staging`
   - Region: Choose closest
3. **Add Prometheus data source**:
   - Go to "Connections" → "Data sources"
   - Click "Add data source"
   - Select "Prometheus"
   - URL: `https://otto-backend-staging.fly.dev/metrics`
   - Auth: None (public endpoint)
   - Click "Save & test"

4. **Import dashboards**:
   - Go to "Dashboards" → "Import"
   - Upload: `grafana/dashboards/api-performance.json`
   - Click "Import"
   - Repeat for: `grafana/dashboards/business-metrics.json`

### Option B: Self-Hosted Grafana

```bash
# Using Docker
docker run -d \
  -p 3000:3000 \
  --name=grafana \
  grafana/grafana-oss

# Open: http://localhost:3000
# Login: admin / admin (change password)

# Add Prometheus data source (same as above)
# Import dashboards (same as above)
```

**✅ Checkpoint**: Grafana showing live metrics from your backend.

---

## 🔔 Step 8: Configure Alerts (5 minutes)

### Sentry Alerts (Automatic)

Sentry auto-alerts on:
- ✅ Unhandled exceptions
- ✅ Error rate spikes
- ✅ Performance degradation

**Configure notifications**:
1. Go to Sentry → Project Settings → Alerts
2. Add notification channel (Email, Slack, PagerDuty)
3. Set alert rules:
   - Error rate > 5% → Alert immediately
   - New error type → Alert on first occurrence

### Grafana Alerts

**Already configured in dashboards**:
- ✅ Error rate > 5% → Alert
- ✅ P95 latency > 500ms → Alert

**Set up notification channel**:
1. In Grafana: Alerting → Contact points
2. Add contact point:
   - Name: "Otto Team Slack"
   - Integration: Slack webhook
   - Webhook URL: Your Slack webhook
3. In each dashboard, alerts will use this channel

### Fly.io Monitoring

```bash
# Set up health checks (automatic in fly.toml)
# Fly.io will auto-restart if health check fails

# View health check status
fly checks list
```

**✅ Checkpoint**: Alerts configured and tested.

---

## ✅ Deployment Complete! What You Have Now

### Live Staging Environment

**URLs**:
- Backend: https://otto-backend-staging.fly.dev
- Swagger UI: https://otto-backend-staging.fly.dev/docs
- ReDoc: https://otto-backend-staging.fly.dev/redoc
- Metrics: https://otto-backend-staging.fly.dev/metrics
- Health: https://otto-backend-staging.fly.dev/health

### Monitoring & Observability

**Sentry**: https://sentry.io
- Real-time error tracking
- Performance monitoring
- Issue alerts

**Grafana**: https://your-instance.grafana.net
- API performance dashboard
- Business metrics dashboard
- Real-time metrics (10s refresh)

**Fly.io Dashboard**: https://fly.io/dashboard
- Deployment status
- Resource usage
- Logs

---

## 🎯 Next Steps

### Immediate (Today)

1. **Share with Frontend Team**:
   ```
   Subject: Staging Backend Ready for Integration
   
   Hey team,
   
   Backend is deployed to staging and ready for integration!
   
   URLs:
   - API: https://otto-backend-staging.fly.dev
   - Docs: https://otto-backend-staging.fly.dev/docs
   
   Files to import:
   - Otto_Backend_API.postman_collection.json
   - Otto_Environments.postman_environment.json
   - API_DOCUMENTATION_GUIDE.md
   
   Test credentials:
   - Clerk: test@roofco.com / password123
   - Company ID: org_test_abc123
   
   Let me know if you have questions!
   ```

2. **Monitor for Issues**:
   - Check Sentry for errors (first hour is critical)
   - Check Grafana for performance
   - Check Fly.io logs: `fly logs`

3. **Test End-to-End**:
   - Login via frontend → Should work
   - Make API calls → Should work
   - Check data in database → Should persist

### This Week

4. **Run Load Tests**:
   ```bash
   cd services/dashboard
   locust -f tests/load/locustfile.py \
       --host=https://otto-backend-staging.fly.dev \
       --users=100 \
       --spawn-rate=10 \
       --run-time=5m \
       --headless \
       --html=load-test-report.html
   ```

5. **Monitor Performance**:
   - Watch Grafana dashboards
   - Identify slow queries
   - Optimize as needed

6. **Frontend Integration**:
   - Frontend team starts building UI
   - Test all workflows end-to-end
   - Fix any integration issues

### When UWC Credentials Arrive

7. **Configure UWC** (15 minutes):
   ```bash
   # Set UWC credentials
   fly secrets set UWC_BASE_URL="https://uwc-staging.shunya.ai"
   fly secrets set UWC_API_KEY="uwc_key_..."
   fly secrets set UWC_HMAC_SECRET="uwc_hmac_..."
   
   # Enable one feature at a time
   fly secrets set ENABLE_UWC_RAG="true"
   
   # Test Ask Otto with real AI
   curl -X POST https://otto-backend-staging.fly.dev/api/v1/rag/query \
     -H "Authorization: Bearer $TOKEN" \
     -d '{"query": "Test question"}'
   
   # If works, enable others
   fly secrets set ENABLE_UWC_ASR="true"
   fly secrets set ENABLE_UWC_FOLLOWUPS="true"
   fly secrets set ENABLE_UWC_TRAINING="true"
   ```

---

## 🐛 Troubleshooting

### Deployment Fails

**Error**: "Health check failed"
```bash
# Check logs
fly logs

# Common issues:
# 1. Database connection string wrong
# 2. Missing required secrets
# 3. Migration not run

# Fix and redeploy
fly deploy
```

**Error**: "Port already in use"
```bash
# Fly.io uses PORT environment variable (auto-set)
# Make sure your app uses: int(os.getenv("PORT", 8000))
```

### Can't Connect to Database

```bash
# Test connection
psql "$DATABASE_URL" -c "SELECT 1"

# If fails:
# 1. Check DATABASE_URL format: postgresql://user:pass@host:5432/dbname
# 2. Check firewall rules (allow Fly.io IPs)
# 3. Check SSL settings (add ?sslmode=require)
```

### S3 Upload Fails

```bash
# Test credentials
aws s3 ls s3://otto-documents-staging --profile default

# If fails:
# 1. Check AWS_ACCESS_KEY_ID is correct
# 2. Check AWS_SECRET_ACCESS_KEY is correct
# 3. Check IAM permissions include S3FullAccess
# 4. Check bucket name is exact: otto-documents-staging
```

### Sentry Not Receiving Errors

```bash
# Check Sentry DSN is set
fly secrets list | grep SENTRY_DSN

# Trigger test error
curl -X GET https://otto-backend-staging.fly.dev/api/v1/calls/999999/analysis \
  -H "Authorization: Bearer $TOKEN"

# Should 404 and appear in Sentry within 1-2 minutes
```

---

## 🎉 Success Checklist

After deployment, verify:

**Deployment**:
- [ ] `fly status` shows "running"
- [ ] `fly logs` shows no errors
- [ ] Health endpoint returns healthy

**Database**:
- [ ] Migration applied (alembic current shows 003)
- [ ] 7 new tables exist
- [ ] Can query database

**Storage**:
- [ ] S3 bucket created
- [ ] IAM user created
- [ ] Test upload/download works

**Monitoring**:
- [ ] Sentry project created
- [ ] Sentry receiving events
- [ ] Grafana dashboards imported
- [ ] Grafana showing live metrics

**Testing**:
- [ ] Postman collection works
- [ ] All endpoints return expected responses
- [ ] Errors handled gracefully

**Frontend**:
- [ ] Frontend team has all files
- [ ] Frontend can make API calls
- [ ] Auth flow working

---

## 📈 Performance Targets

After deployment, monitor for:

| Metric | Target | Alert Threshold |
|--------|--------|-----------------|
| **Uptime** | 99.9% | < 99% |
| **Error Rate** | < 1% | > 5% |
| **P95 Latency** | < 500ms | > 1s |
| **Health Check** | Always 200 | Any failure |
| **Database Connections** | < 40 active | > 50 |

**Check these in Grafana** every day for the first week.

---

## 🔄 Rollback Plan (If Needed)

If deployment goes wrong:

```bash
# Rollback to previous version
fly releases

# Note the version number (e.g., v5)
fly rollback v5

# Or rollback migration
cd services/dashboard
alembic downgrade -1

# Then redeploy
fly deploy
```

---

## 📞 Support

**If Stuck**:
1. Check this guide's troubleshooting section
2. Check Fly.io docs: https://fly.io/docs
3. Check logs: `fly logs`
4. Check Sentry for errors
5. Ask in team Slack: #otto-backend

---

**Status**: ✅ **GUIDE COMPLETE**  
**Estimated Time**: 45-60 minutes for full deployment  
**Difficulty**: Easy (mostly configuration)

**Next**: Run `./deploy_staging.sh` to automate most of this!


