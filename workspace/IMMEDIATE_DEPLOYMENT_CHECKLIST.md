# Immediate Deployment Checklist

**Project**: OttoAI Platform  
**Date**: October 9, 2025  
**Status**: Week 1-4 Implementation Complete - Ready for Deployment

---

## Pre-Deployment Checklist

### 1. Database Migration ⏱️ 5 minutes

```bash
cd ottoai-backend/services/dashboard

# Check current migration status
alembic current

# Preview what will be created
alembic upgrade 003_ai_models --sql > migration_preview.sql
# Review migration_preview.sql

# Apply migration to staging
alembic upgrade head

# Verify tables created
psql $DATABASE_URL -c "\dt" | grep -E "(call_transcripts|call_analysis|rag_documents|rag_queries|followup_drafts|personal_clone_jobs|audit_logs)"
```

**Expected Output**: All 7 new tables should appear

---

### 2. AWS S3 Setup ⏱️ 15 minutes

#### Option A: Quick Setup (AWS Console)

1. **Create S3 Bucket**
   - Go to AWS S3 Console
   - Click "Create bucket"
   - Name: `otto-documents-staging` (or `-prod`)
   - Region: `us-east-1`
   - Block public access: ✅ ON (we'll use presigned URLs)
   - Click "Create bucket"

2. **Create IAM User**
   - Go to IAM → Users → Create user
   - Name: `otto-s3-access`
   - Attach policy: `AmazonS3FullAccess` (or create custom with limited permissions)
   - Create access key
   - **Save**: Access Key ID and Secret Access Key

3. **Configure CORS** (for browser uploads)
   - Select bucket → Permissions → CORS
   - Add:
   ```json
   [
     {
       "AllowedOrigins": ["https://app.otto.ai", "https://receptionist.otto.ai"],
       "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
       "AllowedHeaders": ["*"],
       "MaxAgeSeconds": 3000
     }
   ]
   ```

#### Option B: CLI Setup (Faster)

```bash
# Create bucket
aws s3 mb s3://otto-documents-staging --region us-east-1

# Configure CORS
cat > cors.json << 'EOF'
{
  "CORSRules": [
    {
      "AllowedOrigins": ["*"],
      "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
      "AllowedHeaders": ["*"],
      "MaxAgeSeconds": 3000
    }
  ]
}
EOF

aws s3api put-bucket-cors --bucket otto-documents-staging --cors-configuration file://cors.json

# Create IAM user and get credentials
aws iam create-user --user-name otto-s3-access
aws iam attach-user-policy --user-name otto-s3-access --policy-arn arn:aws:iam::aws:policy/AmazonS3FullAccess
aws iam create-access-key --user-name otto-s3-access

# Save the AccessKeyId and SecretAccessKey from output
```

---

### 3. Sentry Setup ⏱️ 5 minutes

1. **Create Sentry Account**
   - Go to https://sentry.io
   - Sign up / log in
   - Create organization: "Otto AI"

2. **Create Project**
   - Click "Create Project"
   - Platform: "Python" → "FastAPI"
   - Name: "otto-backend-staging"
   - Click "Create Project"

3. **Get DSN**
   - Copy DSN from project settings
   - Format: `https://abc123@o123456.ingest.sentry.io/7654321`

---

### 4. Configure Environment Variables ⏱️ 5 minutes

```bash
# AWS S3
fly secrets set AWS_ACCESS_KEY_ID="AKIAXXXXXXXXXXXXX"
fly secrets set AWS_SECRET_ACCESS_KEY="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
fly secrets set AWS_REGION="us-east-1"
fly secrets set S3_BUCKET="otto-documents-staging"

# Sentry
fly secrets set SENTRY_DSN="https://abc123@o123456.ingest.sentry.io/7654321"
fly secrets set SENTRY_TRACES_SAMPLE_RATE="0.1"

# UWC Feature Flags (keep disabled until Week 5)
fly secrets set ENABLE_UWC_RAG="false"
fly secrets set ENABLE_UWC_ASR="false"
fly secrets set ENABLE_UWC_TRAINING="false"
fly secrets set ENABLE_UWC_FOLLOWUPS="false"

# Verify secrets set
fly secrets list
```

---

### 5. Install New Dependencies ⏱️ 2 minutes

```bash
cd ottoai-backend/services/dashboard

# Verify requirements.txt has new packages
grep -E "(sentry-sdk|boto3|factory-boy|locust)" requirements.txt

# If deploying to Fly.io, dependencies install automatically
# For local development:
pip install -r requirements.txt
```

---

### 6. Deploy to Staging ⏱️ 5 minutes

```bash
cd ottoai-backend/services/dashboard

# Build and deploy
fly deploy

# Check deployment status
fly status

# Check logs for errors
fly logs

# Verify app is healthy
curl https://otto-staging.fly.dev/health
```

**Expected Response**:
```json
{
  "status": "healthy",
  "timestamp": "2025-10-09T12:00:00Z",
  "checks": {
    "database": true,
    "redis": true
  }
}
```

---

### 7. Smoke Test Endpoints ⏱️ 10 minutes

Get a valid Clerk token first:
```bash
# From frontend or Clerk dashboard
TOKEN="eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Test Ask Otto**:
```bash
curl -X POST https://otto-staging.fly.dev/api/v1/rag/query \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"query": "What are the most common objections?", "max_results": 5}'
```

Expected: Mock answer with citations

**Test Document Upload**:
```bash
curl -X POST https://otto-staging.fly.dev/api/v1/rag/documents/upload \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@test.pdf" \
  -F "document_type=sop"
```

Expected: Document ID and status

**Test Call Analysis**:
```bash
# Create a test call first, then:
curl -X POST https://otto-staging.fly.dev/api/v1/calls/123/analyze \
  -H "Authorization: Bearer $TOKEN"
```

Expected: Job ID and status "queued"

**Test Follow-Up Draft**:
```bash
curl -X POST https://otto-staging.fly.dev/api/v1/followups/draft \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"call_id": 123, "draft_type": "sms", "tone": "friendly"}'
```

Expected: Draft text (mock)

**Test Personal Clone**:
```bash
curl -X POST https://otto-staging.fly.dev/api/v1/clone/train \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"rep_id": "rep_123", "training_data_type": "calls", "training_call_ids": [101, 102]}'
```

Expected: Job ID and status

---

### 8. Verify Sentry Integration ⏱️ 2 minutes

1. Trigger a test error:
```bash
# This should return 404 and log to Sentry
curl https://otto-staging.fly.dev/api/v1/calls/999999/analysis \
  -H "Authorization: Bearer $TOKEN"
```

2. Check Sentry dashboard (sentry.io)
   - Should see new error event
   - Should include tenant_id, user_id in context
   - Should have full stack trace

---

### 9. Verify S3 Integration ⏱️ 2 minutes

1. Upload a document (Step 7)
2. Check S3 console
   - Navigate to your bucket
   - Should see: `{tenant_id}/documents/{uuid}/{filename}`
   - Verify file accessible via presigned URL

---

### 10. Monitor Logs ⏱️ 5 minutes

```bash
# Watch logs in real-time
fly logs

# Look for:
- "Sentry initialized for environment: staging" ✅
- "S3 storage service initialized" ✅
- "RAG query processed successfully" ✅
- Any errors or warnings ⚠️
```

---

## Post-Deployment Validation

### Database Health

```bash
# Connect to database
fly postgres connect -a otto-staging-db

# Check table sizes
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

# Verify new tables exist
\dt

# Check indexes
SELECT tablename, indexname FROM pg_indexes WHERE schemaname = 'public' AND tablename LIKE '%call_%';
```

### Application Metrics

```bash
# Check Prometheus metrics
curl https://otto-staging.fly.dev/metrics | grep -E "(rag_queries|call_analyses|followup_drafts)"

# Should see counters at 0 initially
```

---

## Rollback Plan (If Issues Found)

### Rollback Migration

```bash
cd ottoai-backend/services/dashboard

# Rollback to previous version
alembic downgrade -1

# Or specific version
alembic downgrade 002_add_performance_indexes
```

### Rollback Deployment

```bash
# List releases
fly releases

# Rollback to previous release
fly releases rollback <previous-version>
```

---

## Success Criteria

Before marking deployment complete, verify:

- [ ] Database migration applied successfully
- [ ] All 7 new tables exist
- [ ] S3 bucket created and accessible
- [ ] Sentry receiving errors
- [ ] All smoke tests pass
- [ ] No errors in logs
- [ ] Application responds to health checks
- [ ] Frontend can call new endpoints

---

## Next Steps After Deployment

### Immediate (Today)
1. Share backend URL with frontend team
2. Share `FRONTEND_API_INTEGRATION_GUIDE.md` with frontend
3. Monitor Sentry for any errors
4. Monitor Fly.io metrics (CPU, memory, requests)

### This Week
1. Frontend builds Ask Otto UI
2. Frontend builds call analysis UI
3. Frontend builds document upload UI
4. Request UWC staging credentials (if not done)

### Week 5 (When UWC Arrives)
1. Configure UWC environment variables
2. Enable feature flags one by one
3. Test real AI responses
4. Monitor performance and errors

---

## Estimated Time

**Total Time**: ~45 minutes
- Migration: 5 min
- S3 setup: 15 min
- Sentry setup: 5 min
- Configure env vars: 5 min
- Deploy: 5 min
- Smoke test: 10 min

---

**Status**: ✅ **READY TO DEPLOY**  
**Risk Level**: Low (all changes are additive, no breaking changes)  
**Rollback**: Easy (single command if needed)


