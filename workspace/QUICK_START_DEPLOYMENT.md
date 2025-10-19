# Quick Start: Deploy Otto Backend to Staging

**Time Required**: 60 minutes  
**Difficulty**: Easy (mostly configuration)  
**Result**: Backend deployed + Frontend unblocked

---

## ⚡ Super Quick Version (For Experienced Devs)

```bash
# 1. Set up AWS S3 (15 min)
aws s3 mb s3://otto-documents-staging
aws iam create-user --user-name otto-s3-staging
aws iam attach-user-policy --user-name otto-s3-staging --policy-arn arn:aws:iam::aws:policy/AmazonS3FullAccess
aws iam create-access-key --user-name otto-s3-staging
# Save: ACCESS_KEY_ID and SECRET_ACCESS_KEY

# 2. Set up Sentry (5 min)
# Go to sentry.io → Create project "otto-backend-staging" → Copy DSN

# 3. Configure Fly.io (10 min)
cd /Users/tusharmehrotra/Documents/ottoai-workspace/ottoai-backend/services/dashboard
fly secrets set DATABASE_URL="postgresql://..."
fly secrets set REDIS_URL="redis://..."
fly secrets set AWS_ACCESS_KEY_ID="AKIA..."
fly secrets set AWS_SECRET_ACCESS_KEY="..."
fly secrets set S3_BUCKET="otto-documents-staging"
fly secrets set SENTRY_DSN="https://...@sentry.io/..."
fly secrets set CLERK_SECRET_KEY="sk_test_..."
# (See full list in STAGING_DEPLOYMENT_GUIDE.md)

# 4. Deploy (10 min)
./deploy_staging.sh

# 5. Test (10 min)
curl https://your-app.fly.dev/health
# Import Postman collection and test endpoints

# 6. Share with frontend (10 min)
# Email team with URL, docs, Postman collection
```

**Done!** ✅

---

## 📋 Detailed Step-by-Step

### Prerequisites

Install required tools:

```bash
# Fly.io CLI
brew install flyctl  # Mac
# OR
curl -L https://fly.io/install.sh | sh  # Linux

# AWS CLI
brew install awscli  # Mac
# OR
pip install awscli  # Python

# Verify installations
fly version
aws --version
alembic --version  # Should already be installed
```

---

### Step 1: AWS S3 Setup (15 minutes)

**Option A: AWS Console** (Recommended for first time)

1. Go to https://console.aws.amazon.com/s3
2. Click "Create bucket"
   - Name: `otto-documents-staging`
   - Region: `us-east-1`
   - Block public access: ✅ ON
   - Click "Create"
3. Go to IAM → Users → "Create user"
   - Name: `otto-s3-staging`
   - Attach policy: `AmazonS3FullAccess`
   - Create access key
   - **SAVE**: Access Key ID and Secret Access Key

**Option B: AWS CLI** (For power users)

```bash
aws s3 mb s3://otto-documents-staging --region us-east-1
aws iam create-user --user-name otto-s3-staging
aws iam attach-user-policy \
    --user-name otto-s3-staging \
    --policy-arn arn:aws:iam::aws:policy/AmazonS3FullAccess
aws iam create-access-key --user-name otto-s3-staging
# Save the output
```

---

### Step 2: Sentry Setup (5 minutes)

1. Go to https://sentry.io/signup/
2. Create organization: "Otto AI"
3. Create project:
   - Platform: **Python** → **FastAPI**
   - Name: `otto-backend-staging`
4. Copy DSN from project settings
   - Format: `https://abc123@o123456.ingest.sentry.io/7654321`
   - **SAVE THIS**

---

### Step 3: Configure Fly.io Secrets (10 minutes)

```bash
cd /Users/tusharmehrotra/Documents/ottoai-workspace/ottoai-backend/services/dashboard

# Core secrets
fly secrets set DATABASE_URL="postgresql://user:pass@host:5432/otto_staging"
fly secrets set REDIS_URL="redis://default:password@host:6379"
fly secrets set CLERK_SECRET_KEY="sk_test_..."
fly secrets set CLERK_API_URL="https://api.clerk.com/v1"

# AWS S3 (from Step 1)
fly secrets set AWS_ACCESS_KEY_ID="AKIA..."
fly secrets set AWS_SECRET_ACCESS_KEY="..."
fly secrets set AWS_REGION="us-east-1"
fly secrets set S3_BUCKET="otto-documents-staging"

# Sentry (from Step 2)
fly secrets set SENTRY_DSN="https://abc123@o123456.ingest.sentry.io/7654321"
fly secrets set SENTRY_TRACES_SAMPLE_RATE="0.1"

# UWC (empty for now - will configure when credentials arrive)
fly secrets set UWC_BASE_URL="https://uwc-staging.example.com"
fly secrets set UWC_API_KEY=""
fly secrets set UWC_HMAC_SECRET=""

# Feature flags (start disabled)
fly secrets set ENABLE_UWC_RAG="false"
fly secrets set ENABLE_UWC_ASR="false"
fly secrets set ENABLE_UWC_TRAINING="false"
fly secrets set ENABLE_UWC_FOLLOWUPS="false"

# Environment
fly secrets set ENVIRONMENT="staging"
fly secrets set LOG_LEVEL="INFO"

# Verify all set
fly secrets list
```

---

### Step 4: Deploy to Staging (10 minutes)

```bash
cd /Users/tusharmehrotra/Documents/ottoai-workspace/ottoai-backend/services/dashboard

# Run automated deployment script
./deploy_staging.sh

# This will:
# ✅ Check all secrets are set
# ✅ Run database migration (creates 7 AI tables)
# ✅ Deploy to Fly.io
# ✅ Health check
# ✅ Show you URLs and next steps
```

**Expected Output**:
```
🚀 Otto Backend - Staging Deployment
=====================================
✅ All required secrets configured
📊 Running migration: 003_add_ai_models
✅ Migration successful
🔨 Building and deploying...
✅ Deployment successful
🏥 Health check...
✅ Backend is healthy

✅ Deployment Complete!
🔗 Backend: https://otto-backend-staging.fly.dev
📊 Swagger UI: https://otto-backend-staging.fly.dev/docs
```

---

### Step 5: Verify Deployment (10 minutes)

**Test with curl**:

```bash
# Health check (no auth)
curl https://otto-backend-staging.fly.dev/health

# Expected: {"status": "healthy", "checks": {"database": true, "redis": true}}

# Metrics endpoint (no auth)
curl https://otto-backend-staging.fly.dev/metrics

# Expected: Long text output with Prometheus metrics

# Swagger UI (open in browser)
open https://otto-backend-staging.fly.dev/docs
```

**Test with Postman**:

1. Open Postman Desktop App
2. Import → `Otto_Backend_API.postman_collection.json`
3. Import → `Otto_Environments.postman_environment.json`
4. Select "Staging" environment (top-right dropdown)
5. Update `BASE_URL` to your Fly.io URL
6. Get JWT token from Clerk dashboard
7. Update `JWT_TOKEN` in environment
8. Test "Health Check" → Should return 200 OK
9. Test "Ask Otto Query" → Should return mock response

---

### Step 6: Share with Frontend Team (10 minutes)

**Create test accounts in Clerk** (if not done):
```
1. Go to Clerk dashboard
2. Create test user: test@roofco.com / password123
3. Assign to organization
4. Note the user_id and org_id
```

**Email frontend team**:

```
Subject: Backend Deployed - Ready for Integration

Hi team,

Backend is live on staging!

🔗 URLs:
- Backend: https://otto-backend-staging.fly.dev
- API Docs: https://otto-backend-staging.fly.dev/docs
- Metrics: https://otto-backend-staging.fly.dev/metrics

📦 Files to Import (attached):
1. Otto_Backend_API.postman_collection.json
2. Otto_Environments.postman_environment.json
3. API_DOCUMENTATION_GUIDE.md

🔑 Test Credentials:
- Clerk: test@roofco.com / password123
- Company ID: [your test org_id]

🎯 Start with:
1. Import Postman collection
2. Test health endpoint
3. Test Ask Otto endpoint
4. Build Ask Otto UI first

📅 Kickoff call: [Schedule this]

Questions? Slack #frontend-backend

Thanks!
```

---

## 🎉 You're Done!

**Backend is now**:
- ✅ Deployed to staging
- ✅ Monitored (Sentry catching errors)
- ✅ Documented (Swagger UI at /docs)
- ✅ Ready for frontend integration

**Frontend can**:
- ✅ Start building UI today
- ✅ Test against real staging backend
- ✅ See realistic mock AI responses

**Next milestones**:
1. Frontend builds UI (this week)
2. UWC credentials arrive (next week?)
3. Enable real AI (15 minutes when credentials come)
4. Production launch (4-6 weeks)

---

## 🆘 If Something Goes Wrong

### Deployment Failed

```bash
# Check logs
fly logs --app otto-backend-staging

# Common issues:
# 1. DATABASE_URL wrong format
# 2. Missing required secrets
# 3. Fly.io needs credit card (free tier limit)

# Fix and redeploy
fly deploy
```

### Health Check Fails

```bash
# Check what's wrong
fly status
fly logs

# Test database connection
fly ssh console
python
>>> from app.database import engine
>>> engine.connect()
# Should connect without error
```

### Can't Access Swagger UI

```bash
# Check app is running
fly status

# Check no errors in logs
fly logs | grep ERROR

# Try accessing from browser (not just curl)
open https://your-app.fly.dev/docs
```

### Frontend Can't Connect

```bash
# Check CORS is configured (should be automatic)
# Check JWT token is valid
# Check frontend is using correct BASE_URL
# Test endpoint in Postman first to verify it works
```

---

## 📚 Full Documentation

For complete details, see:

| Guide | Purpose | Time |
|-------|---------|------|
| **`STAGING_DEPLOYMENT_GUIDE.md`** | Complete step-by-step manual | Read: 10 min |
| **`API_DOCUMENTATION_GUIDE.md`** | Full API reference for frontend | Read: 20 min |
| **`WEEK_6_OBSERVABILITY_COMPLETE.md`** | What we built + why | Read: 10 min |
| **`EXECUTIVE_SUMMARY_OCT_10_2025.md`** | High-level status + timeline | Read: 5 min |

---

## ✅ Success Checklist

After deployment, check these:

**Deployment**:
- [ ] `fly status` shows "running"
- [ ] `curl https://your-app.fly.dev/health` returns healthy
- [ ] Swagger UI loads in browser

**Monitoring**:
- [ ] Sentry project shows events
- [ ] Metrics endpoint returns data: `curl https://your-app.fly.dev/metrics`
- [ ] No errors in `fly logs`

**Integration**:
- [ ] Postman collection works with staging URL
- [ ] Frontend team has all files
- [ ] Test user can authenticate

**Performance**:
- [ ] Latency acceptable (<200ms for health check)
- [ ] No memory leaks (check after 1 hour)
- [ ] Database connections stable (<10 active initially)

---

## 🚀 You're Ready!

Run this **ONE command** to deploy everything:

```bash
cd /Users/tusharmehrotra/Documents/ottoai-workspace/ottoai-backend/services/dashboard
./deploy_staging.sh
```

Then follow the prompts. **That's it!**

---

**Questions?** Check `STAGING_DEPLOYMENT_GUIDE.md` for troubleshooting or ask me!



