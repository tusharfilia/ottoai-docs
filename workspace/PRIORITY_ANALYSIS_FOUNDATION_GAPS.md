# 🎯 PRIORITY ANALYSIS: Foundation Gaps Before AI Endpoints

**Date**: January 9, 2025  
**Status**: CRITICAL FOUNDATION AUDIT  
**Decision**: DO NOT BUILD AI ENDPOINTS YET

---

## 🚨 EXECUTIVE SUMMARY

After auditing the codebase, **we have critical foundation gaps** that must be fixed before building AI endpoints. Building AI features now would be **building on quicksand**.

### **The Problem**
The current codebase has:
- ❌ **Missing RBAC decorators** on most routes (security vulnerability)
- ❌ **No tenant scoping validation** in data queries (cross-tenant data leaks)
- ❌ **Incomplete data models** for AI features (no place to store AI results)
- ❌ **No error handling patterns** for external API calls
- ❌ **Missing frontend pages** for AI features (nowhere to display results)

### **The Risk**
If we build AI endpoints now:
1. **Security**: Reps could access other companies' AI insights
2. **Data Loss**: No database tables to store UWC results
3. **Poor UX**: No frontend to display AI features
4. **Technical Debt**: Would need to refactor everything later

---

## 📊 AUDIT FINDINGS

### **1. RBAC Implementation Status**

#### ✅ **What Works**
- RBAC middleware exists (`app/middleware/rbac.py`)
- Decorators defined: `@require_role()`, `@require_tenant_ownership()`
- Tenant extraction from JWT works

#### ❌ **What's Missing**
```python
# app/routes/calls.py - Line 18-25
@router.get("/call/{call_id}")
@require_role("leadership", "csr", "rep")  # ← DECORATOR EXISTS BUT NOT IMPORTED!
async def get_call_details(...):
    # Missing: from app.middleware.rbac import require_role
```

**Impact**: Routes have decorators but they're not imported, so **RBAC is not enforced**.

**Files Affected**:
- `app/routes/calls.py` (3 endpoints)
- `app/routes/company.py` (all endpoints)
- `app/routes/user.py` (all endpoints)
- `app/routes/sales_rep.py` (all endpoints)
- `app/routes/sales_manager.py` (all endpoints)

---

### **2. Tenant Scoping Validation**

#### ❌ **Critical Issue: Cross-Tenant Data Access**

```python
# app/routes/calls.py - Line 32-34
call_record = db.query(call.Call)\
    .filter_by(call_id=call_id, company_id=company_id)\
    .first()
```

**Problem**: `company_id` comes from **query parameter**, not from JWT!

**Attack Vector**:
```bash
# Attacker from Company A can access Company B's data:
GET /call/123?company_id=company_b_id
Authorization: Bearer <company_a_jwt>

# Current code: ✅ Returns Company B's call
# Correct behavior: ❌ Should return 403 Forbidden
```

**Impact**: **Complete multi-tenancy bypass** — any user can access any company's data.

---

### **3. Data Model Gaps for AI Features**

#### ❌ **Missing Tables**

We need these tables to store UWC results:

| Table | Purpose | Status |
|-------|---------|--------|
| `call_transcripts` | Store ASR results from UWC | ❌ Missing |
| `call_analysis` | Store AI coaching/objections | ❌ Missing |
| `rag_documents` | Track uploaded SOPs/scripts | ❌ Missing |
| `rag_queries` | Log Ask Otto queries | ❌ Missing |
| `followup_drafts` | Store AI-generated drafts | ❌ Missing |
| `personal_clone_jobs` | Track training jobs | ❌ Missing |

**Current State**: Call model has basic fields, but nowhere to store:
- Transcript with speaker diarization
- AI-detected objections
- Coaching recommendations
- Sentiment scores
- RAG citations

---

### **4. Error Handling for External APIs**

#### ✅ **What Works**
- UWC client has retry logic
- Metrics recording works
- Structured logging exists

#### ❌ **What's Missing**
```python
# No pattern for handling UWC errors in routes
# Example: What happens if UWC returns 500?

@router.post("/calls/{call_id}/analyze")
async def analyze_call(call_id: str):
    # If this fails, what does frontend see?
    result = await uwc_client.submit_asr_batch(...)  
    # No try/except, no user-friendly error
    return result
```

**Impact**: UWC errors would crash endpoints or return cryptic messages to users.

---

### **5. Frontend Gaps**

#### ❌ **Missing Pages for AI Features**

| Feature | Backend Endpoint | Frontend Page | Status |
|---------|-----------------|---------------|--------|
| Ask Otto | `/rag/query` | `pages/ask-otto.vue` | ❌ Missing |
| Call Analysis | `/calls/{id}/analyze` | `pages/call/{id}.vue` | ⚠️ Exists but no AI section |
| Document Upload | `/documents/upload` | `pages/documents.vue` | ❌ Missing |
| Follow-Up Drafts | `/followups/draft` | `pages/calls/index.vue` | ⚠️ Exists but no draft UI |

**Current Frontend**:
- `pages/index.vue` — Empty (just sign-in button)
- `pages/calls/index.vue` — Exists but no AI features
- `pages/call/[id].vue` — Call details, but no analysis display

---

## 🔧 WHAT NEEDS TO BE BUILT FIRST

### **PHASE 0: Foundation Hardening** (Before AI Endpoints)

#### **Priority 1: Fix RBAC (Security Critical)** ⏱️ **2 hours**

**Task**: Import and enforce RBAC decorators on all routes.

**Files to Fix**:
```python
# app/routes/calls.py
from app.middleware.rbac import require_role, require_tenant_ownership

@router.get("/call/{call_id}")
@require_role("leadership", "csr", "rep")
@require_tenant_ownership("company_id")  # ← Add this!
async def get_call_details(request: Request, call_id: int, ...):
    tenant_id = request.state.tenant_id  # ← Use JWT tenant, not query param
    call_record = db.query(call.Call)\
        .filter_by(call_id=call_id, company_id=tenant_id)\
        .first()
```

**Acceptance Criteria**:
- [ ] All routes import RBAC decorators
- [ ] All routes use `request.state.tenant_id` from JWT
- [ ] Cross-tenant access blocked (403 Forbidden)
- [ ] Tests added: `tests/test_tenant_isolation.py`

---

#### **Priority 2: Add AI Data Models** ⏱️ **3 hours**

**Task**: Create database models for AI features.

**New Models**:

```python
# app/models/call_transcript.py
class CallTranscript(Base):
    __tablename__ = "call_transcripts"
    
    id = Column(String, primary_key=True)
    call_id = Column(Integer, ForeignKey("calls.call_id"))
    tenant_id = Column(String, ForeignKey("companies.id"))  # ← Multi-tenancy
    
    # UWC ASR Results
    uwc_job_id = Column(String, index=True)
    transcript_text = Column(Text)
    speaker_labels = Column(JSON)  # [{speaker: "rep", text: "...", start: 0.0}]
    confidence_score = Column(Float)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Indexes for performance
    __table_args__ = (
        Index('ix_transcripts_tenant_call', 'tenant_id', 'call_id'),
        Index('ix_transcripts_uwc_job', 'uwc_job_id'),
    )

# app/models/call_analysis.py
class CallAnalysis(Base):
    __tablename__ = "call_analysis"
    
    id = Column(String, primary_key=True)
    call_id = Column(Integer, ForeignKey("calls.call_id"))
    tenant_id = Column(String, ForeignKey("companies.id"))
    
    # AI Analysis Results
    objections = Column(JSON)  # ["price", "timeline", "competitor"]
    sentiment_score = Column(Float)  # 0.0 to 1.0
    coaching_tips = Column(JSON)  # [{tip: "...", priority: "high"}]
    rehash_score = Column(Float)  # 0.0 to 10.0
    
    # UWC tracking
    uwc_job_id = Column(String, index=True)
    analyzed_at = Column(DateTime, default=datetime.utcnow)
    
    __table_args__ = (
        Index('ix_analysis_tenant_call', 'tenant_id', 'call_id'),
    )

# app/models/rag_document.py
class RAGDocument(Base):
    __tablename__ = "rag_documents"
    
    id = Column(String, primary_key=True)
    tenant_id = Column(String, ForeignKey("companies.id"))
    
    # Document metadata
    filename = Column(String)
    file_url = Column(String)  # S3 or local path
    document_type = Column(String)  # "sop", "script", "objection_handler"
    uploaded_by = Column(String, ForeignKey("users.id"))
    
    # UWC indexing status
    uwc_job_id = Column(String, index=True)
    indexed_at = Column(DateTime, nullable=True)
    chunk_count = Column(Integer, default=0)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    __table_args__ = (
        Index('ix_rag_docs_tenant', 'tenant_id'),
    )

# app/models/rag_query.py
class RAGQuery(Base):
    __tablename__ = "rag_queries"
    
    id = Column(String, primary_key=True)
    tenant_id = Column(String, ForeignKey("companies.id"))
    user_id = Column(String, ForeignKey("users.id"))
    
    # Query details
    query_text = Column(Text)
    answer_text = Column(Text)
    citations = Column(JSON)  # [{doc_id: "...", chunk: "...", score: 0.9}]
    confidence_score = Column(Float)
    
    # Performance tracking
    latency_ms = Column(Integer)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    __table_args__ = (
        Index('ix_rag_queries_tenant_user', 'tenant_id', 'user_id'),
    )
```

**Alembic Migration**:
```bash
cd ottoai-backend/services/dashboard
alembic revision -m "Add AI data models (transcripts, analysis, RAG)"
# Edit migration file to create tables
alembic upgrade head
```

**Acceptance Criteria**:
- [ ] All models created with tenant scoping
- [ ] Alembic migration generated and tested
- [ ] Indexes added for performance
- [ ] Models imported in `app/models/__init__.py`

---

#### **Priority 3: Error Handling Pattern** ⏱️ **1 hour**

**Task**: Create reusable error handler for UWC calls.

```python
# app/services/uwc_error_handler.py
from fastapi import HTTPException
from app.services.uwc_client import (
    UWCClientError, 
    UWCAuthenticationError, 
    UWCRateLimitError, 
    UWCServerError
)
from app.obs.logging import get_logger

logger = get_logger(__name__)

def handle_uwc_error(e: Exception, context: str) -> HTTPException:
    """
    Convert UWC client errors to user-friendly HTTP exceptions.
    
    Args:
        e: The exception from UWC client
        context: Human-readable context (e.g., "analyzing call")
    
    Returns:
        HTTPException with appropriate status code and message
    """
    if isinstance(e, UWCAuthenticationError):
        logger.error(f"UWC auth error while {context}: {str(e)}")
        return HTTPException(
            status_code=503,
            detail="AI service authentication failed. Please contact support."
        )
    
    elif isinstance(e, UWCRateLimitError):
        logger.warning(f"UWC rate limit while {context}: {str(e)}")
        return HTTPException(
            status_code=429,
            detail="AI service is busy. Please try again in a moment."
        )
    
    elif isinstance(e, UWCServerError):
        logger.error(f"UWC server error while {context}: {str(e)}")
        return HTTPException(
            status_code=503,
            detail="AI service is temporarily unavailable. Please try again later."
        )
    
    elif isinstance(e, UWCClientError):
        logger.error(f"UWC client error while {context}: {str(e)}")
        return HTTPException(
            status_code=500,
            detail=f"Failed to {context}. Please try again."
        )
    
    else:
        logger.exception(f"Unexpected error while {context}")
        return HTTPException(
            status_code=500,
            detail="An unexpected error occurred. Please contact support."
        )

# Usage in routes:
from app.services.uwc_error_handler import handle_uwc_error

@router.post("/calls/{call_id}/analyze")
async def analyze_call(call_id: str):
    try:
        result = await uwc_client.submit_asr_batch(...)
        return result
    except Exception as e:
        raise handle_uwc_error(e, "analyzing call")
```

**Acceptance Criteria**:
- [ ] Error handler created
- [ ] User-friendly messages for each error type
- [ ] Logging includes context
- [ ] Tests added: `tests/test_uwc_error_handling.py`

---

#### **Priority 4: Frontend AI Components** ⏱️ **4 hours**

**Task**: Create basic UI components for AI features.

**New Components**:

```vue
<!-- components/AskOtto.vue -->
<template>
  <Card class="ask-otto">
    <CardHeader>
      <CardTitle>Ask Otto</CardTitle>
      <CardDescription>Get instant answers from your company knowledge base</CardDescription>
    </CardHeader>
    <CardContent>
      <div class="flex gap-2">
        <Input 
          v-model="query" 
          placeholder="e.g., What's the best response to price objections?"
          @keyup.enter="askOtto"
        />
        <Button @click="askOtto" :disabled="loading">
          {{ loading ? 'Thinking...' : 'Ask' }}
        </Button>
      </div>
      
      <div v-if="answer" class="mt-4 p-4 bg-gray-50 rounded">
        <p class="font-semibold">Otto says:</p>
        <p class="mt-2">{{ answer.text }}</p>
        
        <div v-if="answer.citations?.length" class="mt-4">
          <p class="text-sm text-gray-600">Sources:</p>
          <ul class="text-sm">
            <li v-for="cite in answer.citations" :key="cite.doc_id">
              {{ cite.filename }} ({{ (cite.score * 100).toFixed(0) }}% match)
            </li>
          </ul>
        </div>
      </div>
      
      <div v-if="error" class="mt-4 p-4 bg-red-50 text-red-700 rounded">
        {{ error }}
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
const query = ref('')
const answer = ref(null)
const loading = ref(false)
const error = ref(null)

async function askOtto() {
  if (!query.value.trim()) return
  
  loading.value = true
  error.value = null
  
  try {
    const response = await $fetch('/api/v1/rag/query', {
      method: 'POST',
      body: { query: query.value }
    })
    answer.value = response
  } catch (e) {
    error.value = e.data?.detail || 'Failed to get answer'
  } finally {
    loading.value = false
  }
}
</script>
```

```vue
<!-- components/CallAnalysis.vue -->
<template>
  <Card class="call-analysis">
    <CardHeader>
      <CardTitle>AI Coaching</CardTitle>
      <Button @click="analyzeCall" :disabled="loading || analyzed">
        {{ loading ? 'Analyzing...' : analyzed ? 'Analyzed' : 'Analyze Call' }}
      </Button>
    </CardHeader>
    <CardContent v-if="analysis">
      <div class="space-y-4">
        <!-- Objections -->
        <div>
          <h3 class="font-semibold">Objections Detected</h3>
          <div class="flex gap-2 mt-2">
            <Badge v-for="obj in analysis.objections" :key="obj">
              {{ obj }}
            </Badge>
          </div>
        </div>
        
        <!-- Coaching Tips -->
        <div>
          <h3 class="font-semibold">Coaching Tips</h3>
          <ul class="list-disc pl-5 mt-2">
            <li v-for="tip in analysis.coaching_tips" :key="tip.tip">
              {{ tip.tip }}
            </li>
          </ul>
        </div>
        
        <!-- Rehash Score -->
        <div>
          <h3 class="font-semibold">Rehash Score</h3>
          <p class="text-2xl font-bold">{{ analysis.rehash_score }}/10</p>
        </div>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
const props = defineProps<{ callId: number }>()
const analysis = ref(null)
const loading = ref(false)
const analyzed = ref(false)

async function analyzeCall() {
  loading.value = true
  try {
    const response = await $fetch(`/api/v1/calls/${props.callId}/analyze`, {
      method: 'POST'
    })
    // Poll for results
    await pollForAnalysis(response.job_id)
  } finally {
    loading.value = false
  }
}

async function pollForAnalysis(jobId: string) {
  const interval = setInterval(async () => {
    const result = await $fetch(`/api/v1/calls/${props.callId}/analysis`)
    if (result.status === 'complete') {
      analysis.value = result
      analyzed.value = true
      clearInterval(interval)
    }
  }, 2000)
}
</script>
```

**New Pages**:
- `pages/ask-otto.vue` — Ask Otto interface
- `pages/documents.vue` — Document upload for RAG
- Update `pages/call/[id].vue` — Add `<CallAnalysis />` component

**Acceptance Criteria**:
- [ ] Components created and styled
- [ ] Pages added to navigation
- [ ] Loading states handled
- [ ] Error messages displayed
- [ ] Responsive design

---

## 📋 REVISED DEVELOPMENT SEQUENCE

### **Week 1: Foundation Hardening** (Before AI)

| Day | Task | Hours | Owner |
|-----|------|-------|-------|
| Day 1 | Fix RBAC imports + tenant scoping | 2 | Backend |
| Day 1 | Add tenant isolation tests | 1 | Backend |
| Day 2 | Create AI data models | 3 | Backend |
| Day 2 | Generate Alembic migration | 1 | Backend |
| Day 3 | Add error handling pattern | 1 | Backend |
| Day 3 | Create frontend AI components | 4 | Frontend |

**Total**: 12 hours (1.5 days)

---

### **Week 2: AI Endpoints** (After Foundation)

| Day | Task | Hours | Owner |
|-----|------|-------|-------|
| Day 4 | Build RAG query endpoint | 2 | Backend |
| Day 4 | Build call analysis endpoint | 2 | Backend |
| Day 5 | Build document upload endpoint | 2 | Backend |
| Day 5 | Build follow-up draft endpoint | 2 | Backend |
| Day 6 | Integration tests with mock UWC | 3 | Backend |
| Day 6 | Frontend integration | 2 | Frontend |

**Total**: 13 hours (1.6 days)

---

## 🎯 DECISION

### **DO NOT BUILD AI ENDPOINTS YET**

**Rationale**:
1. **Security First**: RBAC bypass is a critical vulnerability
2. **Data Integrity**: Need tables to store AI results
3. **User Experience**: Need UI to display AI features
4. **Technical Debt**: Building on broken foundation = 2x work later

### **NEXT STEPS**

**Immediate (This Session)**:
1. ✅ Fix RBAC imports on all routes
2. ✅ Fix tenant scoping (use JWT, not query params)
3. ✅ Add tenant isolation tests

**Next Session**:
4. Create AI data models
5. Generate Alembic migration
6. Add error handling pattern
7. Create frontend AI components

**Then (Week 2)**:
8. Build AI endpoints (with proper foundation)

---

## 📊 ESTIMATED TIMELINE

### **Original Plan (Broken)**
- Week 1: Build AI endpoints → **Would fail security audit**
- Week 2: Fix foundation → **Refactor everything**
- **Total**: 3 weeks (with rework)

### **Revised Plan (Correct)**
- Week 1: Fix foundation → **Solid base**
- Week 2: Build AI endpoints → **Works first time**
- **Total**: 2 weeks (no rework)

**Time Saved**: 1 week + avoiding security vulnerabilities

---

## ✅ ACCEPTANCE CRITERIA (Phase 0 Complete)

Before building AI endpoints, we must have:

- [ ] **Security**: All routes enforce RBAC + tenant scoping
- [ ] **Data Models**: Tables exist for transcripts, analysis, RAG
- [ ] **Error Handling**: UWC errors return user-friendly messages
- [ ] **Frontend**: Components exist to display AI features
- [ ] **Tests**: Tenant isolation tests pass
- [ ] **Migration**: Alembic migration applied to dev DB

**When all checked**: ✅ Ready to build AI endpoints

---

## 🚀 RECOMMENDATION

**START WITH PHASE 0 (Foundation Hardening)**

This is the **optimal and intuitive next step** because:
1. **Security**: Fixes critical RBAC vulnerability
2. **Correctness**: Ensures multi-tenancy works
3. **Preparedness**: Creates data models for AI
4. **Efficiency**: Avoids rework later

**After Phase 0**: Building AI endpoints will be **fast and safe**.

---

**Ready to start Phase 0?**



