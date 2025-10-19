# Weeks 5-8: Detailed Execution Plan

**Project**: OttoAI Platform Backend  
**Date**: October 9, 2025  
**Scope**: Remaining work to complete 8-week buildout  
**Prerequisites**: Week 1-4 complete (✅ done)

---

## Overview

With Week 1-4 complete, we have:
- ✅ All database models
- ✅ All API endpoints
- ✅ Critical infrastructure
- ✅ Mock support for development

Remaining work focuses on:
- UWC integration (real AI)
- Performance validation
- Production hardening
- Launch readiness

---

## Week 5: UWC Integration (14 hours)

### Prerequisites
- UWC staging credentials received
- UWC API specification confirmed
- HMAC specification confirmed

### Day 1: Initial Integration (6 hours)

**Morning: Configuration** (2 hours)
1. Set UWC environment variables in Fly.io
2. Update `uwc_client.py` if HMAC spec differs
3. Enable `ENABLE_UWC_RAG=true` only (start with one)
4. Deploy to staging

**Afternoon: RAG Testing** (4 hours)
1. Test Ask Otto with real AI
   - Ask 20 different questions
   - Verify answers are contextual
   - Check citations are valid
   - Measure latency (should be <1s)
2. Test document upload → indexing flow
3. Verify webhook delivery (document indexed)
4. Check Sentry for any errors

**Deliverable**: Ask Otto working with real AI ✅

### Day 2: ASR Integration (4 hours)

**Tasks**:
1. Enable `ENABLE_UWC_ASR=true`
2. Trigger analysis on 10 test calls
3. Wait for transcription webhooks
4. Verify transcript storage in `call_transcripts`
5. Verify analysis storage in `call_analysis`
6. Check coaching tips are relevant
7. Check objections detected correctly

**Validation**:
- ASR webhook delivers within 2-5 seconds ✅
- Transcript accuracy visually checked ✅
- Speaker diarization works (rep vs customer) ✅
- Analysis includes coaching/objections ✅

**Deliverable**: Call analysis working with real AI ✅

### Day 3: Follow-Ups & Training (4 hours)

**Morning: Follow-Up Drafts** (2 hours)
1. Enable `ENABLE_UWC_FOLLOWUPS=true`
2. Generate 10 follow-up drafts
3. Verify drafts are contextual (reference call content)
4. Test personal clone vs generic AI
5. Verify quiet hours enforcement

**Afternoon: Personal Clone Training** (2 hours)
1. Enable `ENABLE_UWC_TRAINING=true`
2. Submit training job with 3 calls + 2 videos
3. Monitor training progress webhook
4. Verify status updates (pending → processing → complete)
5. Check quality score

**Deliverable**: All features enabled with real AI ✅

### Success Criteria Week 5
- [ ] All 4 UWC feature flags enabled
- [ ] Ask Otto returns real answers
- [ ] Call analysis returns real coaching
- [ ] Follow-up drafts are contextual
- [ ] Personal clone training completes
- [ ] No errors in Sentry
- [ ] Performance SLAs met (ASR <2s, RAG <1s)

---

## Week 6: Observability & Performance (16 hours)

### Day 1-2: Grafana Dashboards (6 hours)

**Setup Grafana** (1 hour):
```bash
# Option 1: Grafana Cloud (easiest)
# Sign up at grafana.com
# Create workspace
# Get API token

# Option 2: Self-hosted on Fly.io
fly apps create otto-grafana
# Deploy Grafana instance
```

**Dashboard 1: API Performance** (2 hours):
- Request latency (P50, P95, P99) by endpoint
- Error rate by endpoint
- Requests per minute
- Top slowest endpoints

**Dashboard 2: UWC Integration** (2 hours):
- UWC API latency by operation (ASR, RAG, Training)
- Webhook processing times
- Job completion rates (success/failure)
- Queue depths

**Dashboard 3: Business Metrics** (1 hour):
- Ask Otto queries per day
- Calls analyzed per day
- Follow-up drafts generated
- Training jobs submitted

**Configure Alerts**:
- P95 latency > 1000ms → Slack alert
- Error rate > 5% → Email alert
- UWC webhook failures > 10/hour → Page on-call

**Deliverable**: 3 dashboards live + alerts configured ✅

### Day 3-4: Load Testing (6 hours)

**Setup Locust** (1 hour):
```python
# tests/load/locustfile.py - Already have template

# Install
pip install locust

# Run locally first
locust -f tests/load/locustfile.py --host https://otto-staging.fly.dev
```

**Test Scenarios** (3 hours):
1. **Baseline**: 10 concurrent users, 5 minutes
2. **Normal Load**: 50 concurrent users, 10 minutes
3. **Peak Load**: 100 concurrent users, 10 minutes
4. **Stress Test**: 200 concurrent users, 5 minutes

**Metrics to Track**:
- P95 latency < 500ms ✅
- Error rate < 1% ✅
- Database connections < 80% pool ✅
- Memory usage stable ✅

**Optimization** (2 hours):
- Profile slow queries with `EXPLAIN ANALYZE`
- Add missing indexes if found
- Optimize ORM query patterns
- Tune connection pool if needed

**Deliverable**: Load test passing at 100 concurrent users ✅

### Day 5: Database Optimization (4 hours)

**Query Profiling**:
```sql
-- Find slow queries
SELECT query, mean_exec_time, calls
FROM pg_stat_statements
WHERE mean_exec_time > 100  -- > 100ms
ORDER BY mean_exec_time DESC
LIMIT 20;

-- Analyze specific query
EXPLAIN ANALYZE
SELECT * FROM call_analysis 
WHERE tenant_id = 'company_123' 
AND created_at > NOW() - INTERVAL '30 days';
```

**Add Indexes if Needed**:
```sql
-- Example: If filtering by date + status is slow
CREATE INDEX idx_call_analysis_tenant_date_status 
ON call_analysis(tenant_id, created_at DESC, lead_quality);
```

**ORM Optimization**:
- Use `joinedload()` for relationships
- Add `defer()` for large text fields
- Use `with_entities()` for partial selects

**Deliverable**: All queries <100ms at P95 ✅

### Success Criteria Week 6
- [ ] 3 Grafana dashboards operational
- [ ] Alerts configured and tested
- [ ] Load test passes (100 users, P95 <500ms)
- [ ] No slow queries (all <100ms)
- [ ] Memory/CPU usage stable under load

---

## Week 7: Real-Time & Resilience (16 hours)

### Day 1-2: Enhanced WebSocket Events (6 hours)

**Current State**: WebSocket infrastructure exists, need to add events

**Emit Events For**:
```python
# app/routes/webhooks/uwc.py - In each webhook handler

# Analysis complete
await event_bus.publish(
    channel=f"company:{tenant_id}",
    event="call_analysis_complete",
    data={"call_id": call_id, "analysis_id": analysis_id}
)

# Also notify specific user
await event_bus.publish(
    channel=f"user:{rep_id}",
    event="your_call_analyzed",
    data={...}
)
```

**Events to Add**:
1. `call_analysis_complete` → Notify manager/rep
2. `draft_ready` → Notify rep
3. `training_complete` → Notify rep
4. `document_indexed` → Notify uploader
5. `analysis_failed` → Notify manager
6. `training_failed` → Notify rep

**Test**:
- Frontend subscribes to WebSocket
- Backend emits event
- Frontend receives in <1 second
- Reconnection works

**Deliverable**: Real-time notifications working ✅

### Day 3-4: Retry & Circuit Breaker (6 hours)

**Job Retry Mechanism** (3 hours):
```python
# app/services/job_retry.py

async def retry_failed_job(job_type: str, job_id: str):
    """
    Retry a failed UWC job.
    
    Supports: ASR, training, indexing
    """
    # Get original job data from database
    # Resubmit to UWC
    # Track retry count
    # Alert if max retries exceeded
```

**Circuit Breaker** (3 hours):
```python
# app/services/circuit_breaker.py

class CircuitBreaker:
    """
    Prevent cascade failures when UWC is down.
    
    States:
    - CLOSED: Normal operation
    - OPEN: Too many failures, stop calling UWC
    - HALF_OPEN: Test if UWC recovered
    """
    
    def __init__(self, failure_threshold=5, timeout=60):
        self.failure_threshold = failure_threshold
        self.timeout = timeout  # seconds
        self.failure_count = 0
        self.last_failure_time = None
        self.state = "CLOSED"
    
    async def call(self, func, *args, **kwargs):
        if self.state == "OPEN":
            if self._should_attempt_reset():
                self.state = "HALF_OPEN"
            else:
                raise CircuitOpenError("Service unavailable")
        
        try:
            result = await func(*args, **kwargs)
            self._on_success()
            return result
        except Exception as e:
            self._on_failure()
            raise

# Integrate into uwc_client.py
```

**Degraded Mode** (handle UWC unavailable):
- Return cached responses if available
- Queue requests for later
- User-friendly error messages
- Log incidents for follow-up

**Deliverable**: Resilient to UWC outages ✅

### Day 5: Edge Case Testing (4 hours)

**Test Scenarios**:
1. **Very long transcripts** (>1 hour calls, >10,000 words)
2. **Missing audio files** (404 from S3)
3. **Malformed webhook payloads** (invalid JSON, missing fields)
4. **Concurrent analysis requests** (same call_id from multiple users)
5. **Duplicate idempotency keys** (webhook retries)
6. **Invalid file uploads** (corrupted PDFs, >50MB files)
7. **Database connection exhaustion** (simulate 100 concurrent requests)
8. **Redis connection failures** (disconnect Redis mid-operation)

**For Each**:
- Write test case
- Verify graceful handling
- Check error messages are user-friendly
- Ensure no data corruption

**Deliverable**: Edge cases handled gracefully ✅

### Success Criteria Week 7
- [ ] Real-time events flowing to frontend
- [ ] Failed jobs can be retried
- [ ] Circuit breaker prevents cascades
- [ ] All edge cases handled
- [ ] No unhandled exceptions in Sentry

---

## Week 8: QA & Production Launch (20 hours)

### Day 1-2: Contract Testing (8 hours)

**Run Complete Test Suite** (from `CONTRACT_TEST_PLAN.md`):

**Authentication Tests** (1 hour):
- Valid JWT accepted
- Invalid JWT rejected
- Expired token handled
- Missing auth header rejected

**Schema Validation Tests** (2 hours):
- All request schemas validated
- All response schemas correct
- Error responses well-formed
- Field validation working

**HMAC Verification Tests** (1 hour):
- Valid signatures accepted
- Invalid signatures rejected
- Timestamp validation
- Replay attack prevention

**Idempotency Tests** (1 hour):
- Duplicate webhooks ignored
- Database constraints enforced
- Redis cache working

**Performance Tests** (2 hours):
- ASR: P50 <2s, P95 <5s ✅
- RAG: P50 <1s, P95 <3s ✅
- Webhooks: P50 <500ms, P95 <1s ✅
- Document upload: P50 <5s ✅

**Security Tests** (1 hour):
- RBAC enforced on all endpoints
- Cross-tenant access blocked
- Rate limiting works
- Input validation prevents injection

**Target**: >99% pass rate

### Day 3: Documentation (4 hours)

**Generate OpenAPI Spec** (1 hour):
```bash
# FastAPI auto-generates
python scripts/generate_openapi.py > docs/openapi.json

# Validate
openapi-generator validate -i docs/openapi.json
```

**Write Operations Runbook** (3 hours):

**Sections**:
1. **Deployment Process**
   - How to deploy
   - Rollback procedures
   - Migration process

2. **Common Incidents**
   - UWC unavailable → Enable circuit breaker
   - Database slow → Check connection pool
   - High error rate → Check Sentry, rollback if needed

3. **Monitoring & Alerts**
   - What each alert means
   - How to investigate
   - Escalation path

4. **Maintenance**
   - Database backups (automated)
   - Log retention (30 days)
   - Secret rotation process

**Deliverable**: Complete ops documentation ✅

### Day 4: Production Deployment (4 hours)

**Pre-Deployment** (1 hour):
```bash
# Verify staging is stable
fly status -a otto-staging

# Check error rate in Sentry (should be <1%)

# Run final migration preview
alembic upgrade head --sql > production_migration.sql
# Review carefully
```

**Deployment** (2 hours):
```bash
# 1. Backup production database
fly postgres backup create -a otto-prod-db

# 2. Run migration
fly ssh console -a otto-prod
cd /app
alembic upgrade head

# 3. Deploy new code
fly deploy -a otto-prod

# 4. Verify health
curl https://otto-prod.fly.dev/health

# 5. Smoke test critical paths
curl https://otto-prod.fly.dev/api/v1/rag/query \
  -H "Authorization: Bearer $PROD_TOKEN" \
  -d '{"query": "test"}'
```

**Post-Deployment Monitoring** (1 hour):
- Watch logs for 30 minutes
- Check Sentry for errors
- Monitor Grafana dashboards
- Test each main feature manually

**Deliverable**: Production deployment successful ✅

### Day 5: Go/No-Go Assessment (4 hours)

**Review Checklist** (from `INTEGRATION_READINESS_CHECKLIST.md`):

**Critical Items**:
- [ ] All critical tickets (B001-B002, I001-I002, R001-R002, F001, P001-P002) complete
- [ ] All high-priority tickets complete
- [ ] UWC integration working
- [ ] Contract tests passing >99%
- [ ] Performance SLAs met
- [ ] Security audit passed
- [ ] Grafana dashboards configured
- [ ] Production deployed successfully

**Metrics Review**:
- Uptime: >99.9% ✅
- P95 latency: <500ms ✅
- Error rate: <1% ✅
- UWC integration success: >95% ✅

**Stakeholder Sign-Off**:
- [ ] Technical lead approval
- [ ] Product lead approval
- [ ] Security lead approval

**Decision**:
- **GO**: All criteria met → Announce launch
- **NO-GO**: Critical issues → Fix and reassess in 1 week

**Deliverable**: Launch decision made ✅

---

## Detailed Task Breakdown

### Week 5 Tasks (Granular)

| Task | Time | Dependencies | Owner |
|------|------|--------------|-------|
| Set UWC env vars | 15 min | UWC creds | Backend |
| Update HMAC if needed | 30 min | UWC spec | Backend |
| Enable RAG flag | 5 min | Config | Backend |
| Test 20 RAG queries | 2 hours | RAG enabled | Backend + QA |
| Measure RAG latency | 30 min | Tests done | Backend |
| Enable ASR flag | 5 min | RAG validated | Backend |
| Test 10 call analyses | 2 hours | ASR enabled | Backend + QA |
| Verify webhooks | 1 hour | Tests done | Backend |
| Enable follow-ups flag | 5 min | ASR validated | Backend |
| Test 10 drafts | 1 hour | Followups enabled | Backend |
| Enable training flag | 5 min | All validated | Backend |
| Test clone training | 2 hours | Training enabled | Backend |
| Performance validation | 2 hours | All enabled | Backend |
| **Total** | **14 hours** | | |

### Week 6 Tasks (Granular)

| Task | Time | Dependencies | Owner |
|------|------|--------------|-------|
| Set up Grafana account | 30 min | None | DevOps |
| Connect to Prometheus | 30 min | Grafana ready | DevOps |
| Build API dashboard | 2 hours | Connected | DevOps |
| Build UWC dashboard | 2 hours | Connected | DevOps |
| Build business dashboard | 1 hour | Connected | DevOps |
| Configure alerts | 1 hour | Dashboards done | DevOps |
| Test alert delivery | 30 min | Alerts configured | DevOps |
| Set up Locust | 30 min | None | Backend |
| Run baseline test | 1 hour | Setup done | Backend + QA |
| Run normal load test | 1 hour | Baseline done | Backend + QA |
| Run peak load test | 1 hour | Normal done | Backend + QA |
| Run stress test | 1 hour | Peak done | Backend + QA |
| Profile slow queries | 2 hours | Load tests done | Backend |
| Optimize queries | 2 hours | Profiling done | Backend |
| **Total** | **16 hours** | | |

### Week 7 Tasks (Granular)

| Task | Time | Dependencies | Owner |
|------|------|--------------|-------|
| Add WebSocket events | 3 hours | None | Backend |
| Test event delivery | 2 hours | Events added | Backend + QA |
| Handle reconnection | 1 hour | Testing done | Backend |
| Build retry mechanism | 3 hours | None | Backend |
| Test job retry | 1 hour | Retry built | Backend |
| Implement circuit breaker | 3 hours | None | Backend |
| Test circuit breaker | 1 hour | CB built | Backend |
| Add degraded mode | 2 hours | CB tested | Backend |
| Test edge cases | 4 hours | None | QA |
| **Total** | **16 hours** (can flex to 20) | | |

### Week 8 Tasks (Granular)

| Task | Time | Dependencies | Owner |
|------|------|--------------|-------|
| Auth contract tests | 1 hour | None | QA |
| Schema validation tests | 2 hours | None | QA |
| HMAC tests | 1 hour | None | QA |
| Idempotency tests | 1 hour | None | QA |
| Performance tests | 2 hours | None | QA |
| Security tests | 1 hour | None | QA |
| Generate OpenAPI spec | 1 hour | None | Backend |
| Write ops runbook | 3 hours | None | Backend |
| Backup production DB | 15 min | None | DevOps |
| Run prod migration | 30 min | Backup done | DevOps |
| Deploy to production | 1 hour | Migration done | DevOps |
| Smoke test production | 1 hour | Deployed | QA |
| Monitor for 2 hours | 2 hours | Smoke tested | DevOps |
| Go/no-go review | 2 hours | All done | All |
| **Total** | **20 hours** | | |

---

## Resource Allocation

### Backend Developer
- Week 5: 14 hours (UWC integration)
- Week 6: 10 hours (load testing, optimization)
- Week 7: 12 hours (real-time, retry, circuit breaker)
- Week 8: 10 hours (testing, deployment support)
- **Total**: 46 hours

### DevOps/Infrastructure
- Week 5: 2 hours (configuration support)
- Week 6: 10 hours (Grafana, monitoring)
- Week 7: 2 hours (support)
- Week 8: 6 hours (production deployment)
- **Total**: 20 hours

### QA/Testing
- Week 5: 4 hours (UWC validation)
- Week 6: 6 hours (load testing)
- Week 7: 4 hours (edge case testing)
- Week 8: 10 hours (contract testing)
- **Total**: 24 hours

**Overall**: 90 hours total project (45 already invested in Week 1-4)

---

## Risk Mitigation

### Risk: UWC Credentials Delayed Beyond Week 4

**Impact**: Week 5 cannot start  
**Probability**: Medium (30%)  
**Mitigation**:
- Continue with Week 6-7 work (UWC-independent)
- Frontend continues with mocks
- No project delay (Week 5 can slide)

### Risk: UWC Schema Differs from Integration Checklist

**Impact**: 1-2 days to adjust client  
**Probability**: Medium (40%)  
**Mitigation**:
- Flexible client design
- Buffer time in Week 5
- Good relationship with UWC team

### Risk: Performance Issues Under Load

**Impact**: Need optimization (3-5 days)  
**Probability**: Low (20%)  
**Mitigation**:
- Week 6 dedicated to optimization
- Connection pooling already configured
- Indexes already optimized

### Risk: Production Issues on Launch

**Impact**: Rollback, fix, redeploy (1-2 days)  
**Probability**: Low (15%)  
**Mitigation**:
- Comprehensive testing in Week 8
- Easy rollback procedure
- Staging environment validates first

---

## Success Criteria (End of Week 8)

### Functional Requirements ✅
- [ ] All MVP features operational
- [ ] UWC integration validated
- [ ] Frontend fully integrated
- [ ] All 4 products working (Exec Web, CSR Web, Rep Mobile, Exec Mobile)

### Performance Requirements ✅
- [ ] P95 latency <500ms
- [ ] Uptime >99.9%
- [ ] Error rate <1%
- [ ] Load test passes (100 concurrent users)

### Security Requirements ✅
- [ ] RBAC enforced on all endpoints
- [ ] Multi-tenant isolation verified
- [ ] Audit logging complete
- [ ] GDPR compliant
- [ ] No secrets in code (verified by CI)

### Quality Requirements ✅
- [ ] Contract tests >99% pass rate
- [ ] Test coverage >80%
- [ ] All linter checks pass
- [ ] Documentation complete

### Operational Requirements ✅
- [ ] Sentry configured
- [ ] Grafana dashboards live
- [ ] Alerts configured
- [ ] Operations runbook complete
- [ ] Rollback tested

---

## Estimated Launch Date

### Optimistic
- UWC creds arrive: October 16
- Week 5 complete: October 23
- Week 6-7 complete: November 6
- Week 8 complete: November 13
- **Launch: Mid-November**

### Realistic
- UWC creds arrive: October 23
- Week 5 complete: October 30
- Week 6-7 complete: November 13
- Week 8 complete: November 20
- **Launch: Late November**

### Conservative
- UWC creds arrive: October 30
- Week 5 complete: November 6 (with issues)
- Week 6-7 complete: November 20
- Week 8 complete: December 4
- **Launch: Early December**

**Current Projection**: Realistic scenario (Late November)

---

## Weekly Sync Agenda

### Week 5 Kickoff (With UWC Team)
- Confirm credentials work
- Clarify any schema questions
- Agree on webhook delivery schedule
- Establish communication channel

### Week 6 Check-In
- Review Grafana dashboards
- Share load test results
- Discuss any performance concerns
- Plan Week 7 work

### Week 7 Check-In
- Demo real-time features
- Review resilience testing
- Plan Week 8 launch activities
- Confirm go-live date

### Week 8 Go-Live Prep
- Final contract test review
- Production deployment plan
- Rollback procedures confirmed
- Launch communication prepared

---

## Bottom Line

**Current State**: 50% complete, on schedule, high quality

**What's Done**: All core features, infrastructure, testing

**What's Next**: UWC integration, performance validation, launch

**Confidence**: 🟢 **HIGH** - Clear path, solid foundation, manageable risks

**Launch ETA**: **Mid-to-Late November 2025**

---

**Status**: ✅ **READY FOR WEEK 5**  
**Blocker**: UWC staging credentials (expected any day)  
**Overall**: 🟢 **ON TRACK FOR SUCCESSFUL LAUNCH**


