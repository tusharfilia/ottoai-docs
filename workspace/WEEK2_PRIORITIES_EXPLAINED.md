# Week 2 Priorities — Explained in Detail

**Project**: OttoAI Platform  
**Date**: October 8, 2025  
**Purpose**: Clarify what "enhancements" mean vs what already exists

---

## 🎯 **QUESTION 1: IDEMPOTENCY ENHANCEMENTS**

### **What We ALREADY Have** ✅

**Current Implementation**: `app/services/idempotency.py`

**How it works**:
```python
@router.post("/webhooks/callrail/call-complete")
@with_idempotency(provider="callrail", event_type="call_complete")
async def call_complete_webhook(request: Request):
    # 1. Extract unique key (provider_id, event_type, external_id)
    # 2. Check database: "Have we seen this webhook before?"
    # 3. If yes → Return 200 immediately (ignore duplicate)
    # 4. If no → Process webhook, then insert key into database
    # 5. Return 200
```

**Storage**: PostgreSQL table `idempotency_keys`
```sql
CREATE TABLE idempotency_keys (
    id UUID PRIMARY KEY,
    company_id UUID NOT NULL,
    provider VARCHAR NOT NULL,       -- "callrail", "twilio", "uwc"
    external_id VARCHAR NOT NULL,    -- "call_123", "msg_456"
    event_type VARCHAR NOT NULL,     -- "call_complete", "sms_received"
    created_at TIMESTAMP
);

CREATE UNIQUE INDEX ON idempotency_keys(company_id, provider, external_id, event_type);
```

**What this prevents**:
- ✅ Duplicate webhook processing (CallRail sends same webhook 3x → we process once)
- ✅ Race conditions (two requests with same ID → only one processes)

**Performance**:
- ⚠️ **Database query on every webhook** (~10-50ms)
- ⚠️ Slow for high-volume (100+ webhooks/second)

---

### **What "Enhancements" Would Add** 🚀

**Proposed Enhancement**: Add **Redis cache** as fast path

**How it would work**:
```python
@with_idempotency(provider="callrail", event_type="call_complete")
async def call_complete_webhook(request: Request):
    key = f"idempotency:{provider}:{external_id}:{event_type}"
    
    # STEP 1: Check Redis (FAST - 1-2ms)
    if redis.exists(key):
        return 200  # Duplicate, return immediately
    
    # STEP 2: Check Database (SLOWER - 10-50ms)
    if db.query(IdempotencyKey).filter(...).first():
        redis.set(key, "1", ex=86400)  # Cache for 24 hours
        return 200
    
    # STEP 3: Process webhook (NEW)
    process_webhook(...)
    
    # STEP 4: Store in both
    db.add(IdempotencyKey(...))
    redis.set(key, "1", ex=86400)
    
    return 200
```

**Benefits**:
- ✅ **10-50x faster** duplicate detection (1-2ms vs 10-50ms)
- ✅ **Reduces database load** (most duplicates caught in Redis)
- ✅ **Better performance** at high volume

**When you need this**:
- High webhook volume (100+ per second)
- Database is slow or under load
- Want sub-millisecond duplicate detection

**When you DON'T need this**:
- ✅ **Current setup works fine** for 10-50 webhooks/second
- ✅ **Database-only is simpler** (one less thing to manage)
- ✅ **No Redis cache = no cache invalidation bugs**

---

### **My Assessment: Is This Enhancement Worth It?**

**Current Status**:
- Your webhook volume: Probably **<10 webhooks/second** (early stage)
- Database latency: Probably **<10ms** (PostgreSQL on Fly.io is fast)
- Current performance: **Totally fine** ✅

**Enhancement Value**: **LOW priority** for Week 2

**Recommendation**: **SKIP THIS ENHANCEMENT**
- Current idempotency works perfectly
- No performance issue yet
- Save 2-3 hours for more valuable features

**When to revisit**:
- Month 6+: When you have 100+ companies
- Webhook volume > 50/second
- Database latency > 50ms

---

## 🎯 **QUESTION 2: OBSERVABILITY DASHBOARDS**

### **What We ALREADY Have** ✅

**Current Implementation**:

**1. Structured Logging** (`app/obs/logging.py`)
```python
logger.info("Processing webhook", extra={
    "company_id": "tenant_123",
    "user_id": "user_456",
    "webhook_provider": "callrail",
    "call_id": "call_789"
})
# Outputs JSON:
{
    "timestamp": "2025-10-08T15:30:00Z",
    "level": "INFO",
    "message": "Processing webhook",
    "company_id": "tenant_123",
    "user_id": "user_456",
    "trace_id": "abc123"
}
```

**2. Prometheus Metrics** (`app/obs/metrics.py`)
```python
# Metrics exist:
http_requests_total
http_request_duration_ms
webhook_processed_total
ws_connections
uwc_requests_total
uwc_request_duration_ms
```

**3. OpenTelemetry Tracing** (`app/obs/tracing.py`)
```python
# Distributed tracing enabled
# Every request has trace_id
# Spans created for database queries, external calls
```

**What this gives you TODAY**:
- ✅ Logs (can grep for errors, search by company)
- ✅ Metrics (available at `/metrics` endpoint)
- ✅ Traces (can see request flow)

**What's MISSING**:
- ❌ **No visual dashboards** (just raw Prometheus data)
- ❌ **No alerts** (you have to check manually)
- ❌ **No charts** (can't see trends over time)

---

### **What "Observability Dashboards" Would Add** 📊

**Proposed Enhancement**: Add **Grafana dashboards**

**What Grafana is**:
- Visual dashboards that show metrics as charts
- Like Google Analytics but for your API
- Auto-refreshes every 5 seconds

**Example Dashboard: "API Performance"**

```
┌─────────────────────────────────────────────────────────┐
│  API Latency (p95)                                      │
│  ────────────────────────────────────────────────────   │
│  [Chart showing latency over time]                      │
│  Current: 234ms ✅ | Target: <500ms                     │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  Error Rate                                             │
│  ────────────────────────────────────────────────────   │
│  [Chart showing % of requests that error]               │
│  Current: 0.5% ✅ | Target: <1%                         │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  Requests Per Minute                                    │
│  ────────────────────────────────────────────────────   │
│  [Chart showing traffic over time]                      │
│  Current: 45/min | Peak: 120/min                        │
└─────────────────────────────────────────────────────────┘
```

**Alerts** (Optional):
- If API latency > 1000ms → Send Slack alert
- If error rate > 5% → Send email
- If WebSocket connections drop to 0 → Page on-call

---

### **How to Set Up Grafana**

**Step 1: Install Grafana** (30 min)
```bash
# Option A: Grafana Cloud (free tier)
# Sign up at grafana.com
# Get API key

# Option B: Self-hosted (Docker)
docker run -d -p 3000:3000 grafana/grafana

# Option C: Fly.io app
fly apps create otto-grafana
fly deploy
```

**Step 2: Connect to Prometheus** (15 min)
```yaml
# Grafana data source config
datasources:
  - name: Otto Prometheus
    type: prometheus
    url: https://otto-api.fly.dev/metrics
    access: proxy
```

**Step 3: Create Dashboards** (1-2 hours)
```json
// Dashboard JSON config
{
  "title": "Otto API Performance",
  "panels": [
    {
      "title": "API Latency (p95)",
      "targets": [{
        "expr": "histogram_quantile(0.95, rate(http_request_duration_ms_bucket[5m]))"
      }]
    },
    {
      "title": "Error Rate",
      "targets": [{
        "expr": "rate(http_requests_total{status=~\"5..\"}[5m])"
      }]
    }
  ]
}
```

**Total Setup Time**: **2-3 hours**

---

### **My Assessment: Is This Enhancement Worth It?**

**Current Status**:
- You have metrics ✅
- You can query them via `/metrics` ✅
- You can see logs in Fly.io console ✅

**What you're missing**:
- Visual charts (have to imagine the data)
- Historical trends (can't see "last week vs this week")
- Alerts (have to check manually)

**Enhancement Value**: **MEDIUM priority** for Week 2

**Recommendation**: **DEFER TO WEEK 3-4**
- Current observability is functional
- Dashboards are nice-to-have, not must-have
- Save 2-3 hours for more critical features

**When to add**:
- Week 3-4: When you have real traffic to monitor
- After UWC integration: When you want to track UWC latency
- Month 2+: When managing multiple customers

---

## 🎯 **BETTER WEEK 2 PRIORITIES**

### **What ACTUALLY Matters More**

Instead of "enhancements" to things that work, focus on **new capabilities**:

---

### **PRIORITY 1: UWC Staging Integration** ⚡ **HIGH VALUE**

**What**: Connect to real UWC API (when they give credentials)

**Why Important**:
- Validates our integration actually works
- Unblocks AI features (Ask Otto, coaching, follow-ups)
- Enables frontend to build real UI
- Week 3 deadline is immovable

**Effort**: 2-3 hours (when UWC provides credentials)

**Blockers**: Waiting for UWC staging credentials

---

### **PRIORITY 2: RAG Query Endpoints** ⚡ **HIGH VALUE**

**What**: Build Otto-side endpoints that frontend will call for Ask Otto

**Why Important**:
- **This is the product!** (Ask Otto is main differentiator)
- Frontend can start building Ask Otto UI
- Users can actually use AI features
- Drives customer value

**Effort**: 2-3 hours

**Endpoints to Build**:
```python
# app/routes/rag.py (NEW FILE)

@router.post("/rag/query")
@require_role("leadership", "csr", "rep")
async def query_ask_otto(request: Request, query: RAGQueryRequest):
    """
    Ask Otto: Natural language Q&A over company data.
    
    Request:
    {
        "query": "What are the most common objections?",
        "filters": {"date_range": "last_7_days"}
    }
    
    Response:
    {
        "answer": "The most common objection is 'price too high' (40%)...",
        "citations": [...],
        "confidence": 0.92
    }
    """
    # Call UWC (or mock if not enabled)
    if settings.ENABLE_UWC_RAG:
        result = await uwc_client.query_rag(
            company_id=request.state.tenant_id,
            request_id=request.state.trace_id,
            query=query.query,
            context={
                "user_role": request.state.user_role,
                "user_id": request.state.user_id
            }
        )
    else:
        # Return mock response
        result = mock_rag_response(query.query)
    
    return result
```

**Blockers**: None! (can use mock UWC server)

---

### **PRIORITY 3: Call Analysis Endpoints** ⚡ **HIGH VALUE**

**What**: Endpoints to trigger AI analysis on call recordings

**Why Important**:
- Enables AI coaching features
- Unblocks objection detection
- Drives product value

**Effort**: 1-2 hours

**Endpoints to Build**:
```python
# app/routes/calls.py (additions)

@router.post("/calls/{call_id}/analyze")
@require_role("leadership", "csr", "rep")
async def analyze_call(request: Request, call_id: str):
    """
    Trigger AI analysis on a call recording.
    
    Analyzes:
    - Lead classification
    - Objections detected
    - SOP stages completed
    - Coaching recommendations
    """
    # Get call record
    call = db.query(Call).filter_by(call_id=call_id).first()
    
    # Send to UWC for analysis
    if settings.ENABLE_UWC_ASR:
        result = await uwc_client.submit_asr_batch(
            company_id=request.state.tenant_id,
            request_id=request.state.trace_id,
            audio_urls=[{
                "url": call.audio_url,
                "call_id": call_id
            }]
        )
    else:
        # Return mock job ID
        result = {"job_id": f"mock_{uuid.uuid4().hex}"}
    
    return result


@router.get("/calls/{call_id}/analysis")
@require_role("leadership", "csr", "rep")
async def get_call_analysis(request: Request, call_id: str):
    """
    Get AI analysis results for a call.
    
    Returns:
    {
        "lead_classification": "qualified",
        "objections": ["price", "timeline"],
        "sop_stages": ["connect", "agenda", "assess"],
        "coaching_tips": ["Set agenda earlier", "Ask for sale"],
        "rehash_score": 7.5
    }
    """
    # Fetch from transcript_analyses table or UWC
    ...
```

**Blockers**: None! (can use mock)

---

### **PRIORITY 4: Document Upload Endpoints** ⚡ **MEDIUM VALUE**

**What**: Allow companies to upload SOPs, sales scripts for RAG

**Why Important**:
- Companies need to seed Ask Otto with their processes
- Makes Ask Otto more accurate
- Simple feature, high customer value

**Effort**: 1-2 hours

**Endpoints to Build**:
```python
# app/routes/documents.py (NEW FILE)

@router.post("/documents/upload")
@require_role("leadership")
async def upload_document(request: Request, file: UploadFile):
    """
    Upload document (SOP, sales script, etc.) for RAG indexing.
    
    Flow:
    1. Upload to S3
    2. Send to UWC for indexing
    3. Return document_id
    """
    # Upload to S3
    s3_url = await upload_to_s3(file, request.state.tenant_id)
    
    # Send to UWC for indexing
    if settings.ENABLE_UWC_RAG:
        result = await uwc_client.index_documents(
            company_id=request.state.tenant_id,
            request_id=request.state.trace_id,
            documents=[{
                "url": s3_url,
                "type": "sop",
                "name": file.filename
            }]
        )
    else:
        result = {"job_id": f"mock_{uuid.uuid4().hex}"}
    
    return result
```

**Blockers**: S3 configuration (can use local storage initially)

---

## 📊 **COMPARISON: ENHANCEMENTS vs NEW FEATURES**

### **Enhancements** (Improve Existing)

| Enhancement | What Exists | What It Adds | Value | Effort |
|-------------|-------------|--------------|-------|--------|
| **Idempotency + Redis** | DB-based idempotency ✅ | Redis cache (10x faster) | Low (works fine now) | 2-3 hours |
| **Grafana Dashboards** | Prometheus metrics ✅ | Visual charts + alerts | Medium (nice to have) | 2-3 hours |
| **Per-route p95 tracking** | Basic metrics ✅ | Detailed latency per endpoint | Low (not urgent) | 1-2 hours |

**Total Enhancements**: 5-8 hours, **Low-Medium value**

---

### **New Features** (Enable Product Value)

| Feature | What It Enables | Value | Effort |
|---------|-----------------|-------|--------|
| **RAG Query Endpoints** | Ask Otto UI | **CRITICAL** (main differentiator) | 2-3 hours |
| **Call Analysis Endpoints** | AI coaching, objection detection | **HIGH** (core feature) | 1-2 hours |
| **Document Upload** | Seed Ask Otto with SOPs | **HIGH** (makes RAG useful) | 1-2 hours |
| **Follow-Up Draft Endpoints** | AI follow-up messages | **HIGH** (automation value) | 2-3 hours |

**Total New Features**: 6-11 hours, **CRITICAL-HIGH value**

---

## 🎯 **REVISED WEEK 2 PRIORITIES**

### **My Recommendation: Focus on NEW capabilities, not enhancements**

**PRIORITY 1: RAG/Ask Otto Endpoints** (2-3 hours)
- Build `/rag/query` endpoint
- Frontend can build Ask Otto UI
- Works with mock UWC (no blocker)
- **Enables main product feature** 🚀

**PRIORITY 2: Call Analysis Endpoints** (1-2 hours)
- Build `/calls/{id}/analyze` endpoint
- Build `/calls/{id}/analysis` endpoint
- Enables AI coaching
- **Drives customer value** 🚀

**PRIORITY 3: Document Upload** (1-2 hours)
- Build `/documents/upload` endpoint
- Companies can seed Ask Otto
- Makes RAG more accurate
- **Quick win** 🚀

**PRIORITY 4: UWC Staging Integration** (2-3 hours, when available)
- Replace mock with real UWC
- Run integration tests
- Enable feature flags
- **Validates everything works** 🚀

**Total**: 6-10 hours of **high-value** work

---

## 💡 **WHAT ABOUT THE "ENHANCEMENTS"?**

### **Idempotency + Redis Cache**
**Decision**: **SKIP for now** ✅
- Current DB-based idempotency works fine
- No performance issue
- Can add later if volume increases (Month 6+)

### **Grafana Dashboards**
**Decision**: **DEFER to Week 4-5** ✅
- After UWC integration, you'll want to track UWC latency
- After customer launch, you'll have real traffic to monitor
- Not urgent for MVP

### **Per-Route p95 Tracking**
**Decision**: **SKIP** ✅
- Already have basic metrics
- Not critical for MVP
- Can add when you have performance issues

---

## ✅ **FINAL WEEK 2 PLAN**

### **Session 1 (Today - 3-4 hours)**
1. Build RAG query endpoints (**enables Ask Otto**)
2. Build call analysis endpoints (**enables AI coaching**)
3. Build document upload (**seeds Ask Otto**)

### **Session 2 (When UWC responds - 2-3 hours)**
1. Integrate with UWC staging
2. Update webhook handlers with real schemas
3. Run integration tests
4. Enable feature flags

### **Total Week 2**: 6-7 hours of **critical product features**

---

## 🎯 **BOTTOM LINE**

### **Your Questions Answered**

**Q1: "Didn't we already implement idempotency?"**  
**A**: Yes! ✅ Current implementation works perfectly. "Enhancement" = add Redis cache for 10x speed, but **not needed yet**.

**Q2: "What are observability dashboards?"**  
**A**: Visual charts (Grafana) that show metrics over time. We have the data, just no charts yet. **Nice to have, not critical for MVP**.

---

### **What to Build Next**

**SKIP**:
- ❌ Idempotency enhancements (current works fine)
- ❌ Grafana dashboards (defer to Week 4-5)

**BUILD**:
- ✅ RAG query endpoints (Ask Otto functionality)
- ✅ Call analysis endpoints (AI coaching)
- ✅ Document upload (seed RAG)
- ✅ UWC staging integration (when credentials arrive)

**Result**: Deliver **actual product features** instead of infrastructure polish

---

**Should I start building the RAG/Ask Otto endpoints now?** That's what will actually enable your AI features!




