# 🎯 BACKEND FOUNDATION PRIORITIES (Production-Ready Architecture)

**Date**: January 9, 2025  
**Scope**: Backend structural/foundational/architectural development ONLY  
**Frontend**: Outsourced to vendor (not in scope)  
**Goal**: Production-ready APIs with bulletproof multi-tenancy, security, and observability

---

## 🚨 EXECUTIVE SUMMARY

**Current State**: Backend has critical foundation gaps that must be fixed before building AI endpoints.

**Risk**: Building AI features now = building on quicksand (security vulnerabilities, data integrity issues).

**Recommendation**: Complete **Phase 0 (Foundation Hardening)** before any new feature development.

**Timeline**: 8 hours (1 day) to fix all critical issues.

---

## 📊 CRITICAL FOUNDATION GAPS (Backend Only)

### **Gap 1: RBAC Not Enforced** 🔴 **CRITICAL SECURITY**

**Problem**: Routes have `@require_role()` decorators but don't import them.

**Current Code** (`app/routes/calls.py`):
```python
# Line 18-25
@router.get("/call/{call_id}")
@require_role("leadership", "csr", "rep")  # ← Decorator exists but NOT IMPORTED!
async def get_call_details(...):
    # RBAC is not actually enforced
```

**Impact**: 
- ❌ Any authenticated user can call any endpoint
- ❌ Reps can access leadership-only endpoints
- ❌ Complete RBAC bypass

**Fix Required**:
```python
# Add import at top of file
from app.middleware.rbac import require_role, require_tenant_ownership

# Decorator now actually works
@router.get("/call/{call_id}")
@require_role("leadership", "csr", "rep")
async def get_call_details(...):
    # Now properly enforced
```

**Files Affected**:
- `app/routes/calls.py` (3 endpoints)
- `app/routes/company.py` (5 endpoints)
- `app/routes/user.py` (4 endpoints)
- `app/routes/sales_rep.py` (2 endpoints)
- `app/routes/sales_manager.py` (3 endpoints)

**Effort**: 30 minutes

---

### **Gap 2: Multi-Tenancy Bypass** 🔴 **CRITICAL SECURITY**

**Problem**: Routes use `company_id` from query parameters instead of JWT.

**Current Code** (`app/routes/calls.py`):
```python
# Line 23-34
async def get_call_details(
    request: Request,
    call_id: int,
    company_id: str,  # ← FROM QUERY PARAM! (user-controlled)
    db: Session = Depends(get_db)
):
    # Query uses user-provided company_id
    call_record = db.query(call.Call)\
        .filter_by(call_id=call_id, company_id=company_id)\
        .first()
```

**Attack Vector**:
```bash
# User from Company A can access Company B's data:
curl -H "Authorization: Bearer <company_a_jwt>" \
  "https://api.otto.ai/call/123?company_id=company_b"

# Current behavior: ✅ Returns Company B's call
# Correct behavior: ❌ Should return 403 Forbidden
```

**Impact**:
- ❌ **Complete multi-tenancy bypass**
- ❌ Any user can access any company's data
- ❌ Data leak across tenants

**Fix Required**:
```python
async def get_call_details(
    request: Request,
    call_id: int,
    # Remove company_id parameter (don't trust user input)
    db: Session = Depends(get_db)
):
    # Get tenant_id from JWT (set by TenantContextMiddleware)
    tenant_id = request.state.tenant_id
    
    # Query using JWT tenant_id (server-controlled)
    call_record = db.query(call.Call)\
        .filter_by(call_id=call_id, company_id=tenant_id)\
        .first()
    
    if not call_record:
        raise HTTPException(404, "Call not found")
```

**Files Affected**:
- `app/routes/calls.py` (all endpoints)
- `app/routes/company.py` (all endpoints)
- `app/routes/user.py` (all endpoints)
- `app/routes/sales_rep.py` (all endpoints)
- `app/routes/sales_manager.py` (all endpoints)

**Effort**: 1 hour

---

### **Gap 3: Missing Data Models for AI Features** 🟡 **HIGH PRIORITY**

**Problem**: No database tables to store AI results from UWC.

**Current State**: 
- `Call` model exists but has no fields for AI analysis
- No table for transcripts with speaker diarization
- No table for AI coaching/objections
- No table for RAG documents/queries
- No table for follow-up drafts

**Impact**:
- ❌ Cannot store UWC ASR results
- ❌ Cannot store AI analysis (objections, coaching)
- ❌ Cannot track RAG documents
- ❌ Cannot log Ask Otto queries
- ❌ Building AI endpoints now = nowhere to save results

**Required Models**:

#### **1. Call Transcripts** (ASR Results)
```python
# app/models/call_transcript.py
from sqlalchemy import Column, String, Integer, Float, Text, DateTime, ForeignKey, JSON, Index
from app.database import Base
from datetime import datetime

class CallTranscript(Base):
    """Stores ASR transcription results from UWC."""
    __tablename__ = "call_transcripts"
    
    id = Column(String, primary_key=True)
    call_id = Column(Integer, ForeignKey("calls.call_id"), nullable=False)
    tenant_id = Column(String, ForeignKey("companies.id"), nullable=False)
    
    # UWC ASR Results
    uwc_job_id = Column(String, index=True, nullable=False)
    transcript_text = Column(Text, nullable=False)
    speaker_labels = Column(JSON)  # [{speaker: "rep", text: "...", start_time: 0.0, end_time: 5.2}]
    confidence_score = Column(Float)
    language = Column(String, default="en-US")
    
    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    processing_time_ms = Column(Integer)
    
    # Multi-tenant performance indexes
    __table_args__ = (
        Index('ix_transcripts_tenant_call', 'tenant_id', 'call_id'),
        Index('ix_transcripts_uwc_job', 'uwc_job_id'),
        Index('ix_transcripts_tenant_created', 'tenant_id', 'created_at'),
    )
```

#### **2. Call Analysis** (AI Coaching)
```python
# app/models/call_analysis.py
from sqlalchemy import Column, String, Integer, Float, DateTime, ForeignKey, JSON, Index
from app.database import Base
from datetime import datetime

class CallAnalysis(Base):
    """Stores AI analysis results (objections, coaching, sentiment)."""
    __tablename__ = "call_analysis"
    
    id = Column(String, primary_key=True)
    call_id = Column(Integer, ForeignKey("calls.call_id"), nullable=False)
    tenant_id = Column(String, ForeignKey("companies.id"), nullable=False)
    
    # AI Analysis Results
    objections = Column(JSON)  # ["price", "timeline", "competitor"]
    objection_details = Column(JSON)  # [{type: "price", timestamp: 45.2, text: "..."}]
    sentiment_score = Column(Float)  # 0.0 (negative) to 1.0 (positive)
    coaching_tips = Column(JSON)  # [{tip: "Address price early", priority: "high", category: "objection_handling"}]
    rehash_score = Column(Float)  # 0.0 to 10.0
    talk_time_ratio = Column(Float)  # rep_talk_time / total_time
    
    # UWC Tracking
    uwc_job_id = Column(String, index=True, nullable=False)
    analyzed_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    analysis_version = Column(String, default="v1")
    
    # Multi-tenant performance indexes
    __table_args__ = (
        Index('ix_analysis_tenant_call', 'tenant_id', 'call_id'),
        Index('ix_analysis_uwc_job', 'uwc_job_id'),
        Index('ix_analysis_tenant_analyzed', 'tenant_id', 'analyzed_at'),
    )
```

#### **3. RAG Documents** (Knowledge Base)
```python
# app/models/rag_document.py
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Index, Enum
from app.database import Base
from datetime import datetime
import enum

class DocumentType(str, enum.Enum):
    SOP = "sop"
    SCRIPT = "script"
    OBJECTION_HANDLER = "objection_handler"
    PRODUCT_INFO = "product_info"
    TRAINING_MATERIAL = "training_material"

class RAGDocument(Base):
    """Tracks documents indexed in UWC RAG system."""
    __tablename__ = "rag_documents"
    
    id = Column(String, primary_key=True)
    tenant_id = Column(String, ForeignKey("companies.id"), nullable=False)
    
    # Document Metadata
    filename = Column(String, nullable=False)
    file_url = Column(String, nullable=False)  # S3 or local path
    document_type = Column(Enum(DocumentType), nullable=False)
    uploaded_by = Column(String, ForeignKey("users.id"), nullable=False)
    file_size_bytes = Column(Integer)
    
    # UWC Indexing Status
    uwc_job_id = Column(String, index=True)
    indexing_status = Column(String, default="pending")  # pending, processing, indexed, failed
    indexed_at = Column(DateTime, nullable=True)
    chunk_count = Column(Integer, default=0)
    error_message = Column(String, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Multi-tenant performance indexes
    __table_args__ = (
        Index('ix_rag_docs_tenant', 'tenant_id'),
        Index('ix_rag_docs_tenant_type', 'tenant_id', 'document_type'),
        Index('ix_rag_docs_uwc_job', 'uwc_job_id'),
        Index('ix_rag_docs_status', 'indexing_status'),
    )
```

#### **4. RAG Queries** (Ask Otto Logs)
```python
# app/models/rag_query.py
from sqlalchemy import Column, String, Integer, Float, Text, DateTime, ForeignKey, JSON, Index
from app.database import Base
from datetime import datetime

class RAGQuery(Base):
    """Logs Ask Otto queries and responses for analytics."""
    __tablename__ = "rag_queries"
    
    id = Column(String, primary_key=True)
    tenant_id = Column(String, ForeignKey("companies.id"), nullable=False)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    
    # Query Details
    query_text = Column(Text, nullable=False)
    answer_text = Column(Text, nullable=False)
    citations = Column(JSON)  # [{doc_id: "...", filename: "...", chunk: "...", score: 0.9}]
    confidence_score = Column(Float)
    
    # Performance Tracking
    latency_ms = Column(Integer)
    uwc_request_id = Column(String)
    
    # Feedback (optional, for future improvement)
    user_rating = Column(Integer, nullable=True)  # 1-5 stars
    user_feedback = Column(Text, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Multi-tenant performance indexes
    __table_args__ = (
        Index('ix_rag_queries_tenant_user', 'tenant_id', 'user_id'),
        Index('ix_rag_queries_tenant_created', 'tenant_id', 'created_at'),
        Index('ix_rag_queries_user_created', 'user_id', 'created_at'),
    )
```

#### **5. Follow-Up Drafts** (AI-Generated Messages)
```python
# app/models/followup_draft.py
from sqlalchemy import Column, String, Integer, Text, DateTime, ForeignKey, JSON, Index, Boolean
from app.database import Base
from datetime import datetime

class FollowUpDraft(Base):
    """Stores AI-generated follow-up message drafts."""
    __tablename__ = "followup_drafts"
    
    id = Column(String, primary_key=True)
    tenant_id = Column(String, ForeignKey("companies.id"), nullable=False)
    call_id = Column(Integer, ForeignKey("calls.call_id"), nullable=False)
    generated_by = Column(String, ForeignKey("users.id"), nullable=False)
    
    # Draft Content
    draft_text = Column(Text, nullable=False)
    draft_type = Column(String, nullable=False)  # "sms", "email", "call_script"
    tone = Column(String)  # "professional", "friendly", "urgent"
    
    # AI Generation Metadata
    uwc_request_id = Column(String)
    prompt_context = Column(JSON)  # Context used to generate draft
    generation_time_ms = Column(Integer)
    
    # Usage Tracking
    used = Column(Boolean, default=False)
    sent_at = Column(DateTime, nullable=True)
    modified_before_send = Column(Boolean, default=False)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Multi-tenant performance indexes
    __table_args__ = (
        Index('ix_drafts_tenant_call', 'tenant_id', 'call_id'),
        Index('ix_drafts_tenant_created', 'tenant_id', 'created_at'),
        Index('ix_drafts_user', 'generated_by'),
    )
```

#### **6. Personal Clone Training Jobs** (Voice Clone Status)
```python
# app/models/personal_clone_job.py
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, JSON, Index, Enum
from app.database import Base
from datetime import datetime
import enum

class TrainingStatus(str, enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"

class PersonalCloneJob(Base):
    """Tracks personal voice clone training jobs."""
    __tablename__ = "personal_clone_jobs"
    
    id = Column(String, primary_key=True)
    tenant_id = Column(String, ForeignKey("companies.id"), nullable=False)
    rep_id = Column(String, ForeignKey("sales_reps.user_id"), nullable=False)
    
    # Training Data
    training_call_ids = Column(JSON)  # [call_id_1, call_id_2, ...]
    total_audio_duration_seconds = Column(Integer)
    
    # UWC Job Tracking
    uwc_job_id = Column(String, index=True, nullable=False)
    status = Column(Enum(TrainingStatus), default=TrainingStatus.PENDING, nullable=False)
    progress_percent = Column(Integer, default=0)
    
    # Results
    model_id = Column(String, nullable=True)  # UWC model identifier
    quality_score = Column(Integer, nullable=True)  # 0-100
    error_message = Column(String, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    
    # Multi-tenant performance indexes
    __table_args__ = (
        Index('ix_clone_jobs_tenant_rep', 'tenant_id', 'rep_id'),
        Index('ix_clone_jobs_uwc_job', 'uwc_job_id'),
        Index('ix_clone_jobs_status', 'status'),
    )
```

**Effort**: 2 hours (create models + Alembic migration)

---

### **Gap 4: No Error Handling Pattern for External APIs** 🟡 **HIGH PRIORITY**

**Problem**: No standardized way to handle UWC API errors.

**Current State**:
```python
# If UWC call fails, what happens?
@router.post("/calls/{call_id}/analyze")
async def analyze_call(call_id: str):
    result = await uwc_client.submit_asr_batch(...)  # What if this fails?
    return result  # No try/except, no user-friendly error
```

**Impact**:
- ❌ UWC errors crash endpoints
- ❌ Cryptic error messages to API consumers
- ❌ No retry logic at route level
- ❌ No graceful degradation

**Fix Required**:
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
            detail={
                "error": "ai_service_unavailable",
                "message": "AI service authentication failed. Please contact support.",
                "context": context
            }
        )
    
    elif isinstance(e, UWCRateLimitError):
        logger.warning(f"UWC rate limit while {context}: {str(e)}")
        return HTTPException(
            status_code=429,
            detail={
                "error": "rate_limit_exceeded",
                "message": "AI service is busy. Please try again in a moment.",
                "context": context,
                "retry_after": 60
            }
        )
    
    elif isinstance(e, UWCServerError):
        logger.error(f"UWC server error while {context}: {str(e)}")
        return HTTPException(
            status_code=503,
            detail={
                "error": "ai_service_error",
                "message": "AI service is temporarily unavailable. Please try again later.",
                "context": context
            }
        )
    
    elif isinstance(e, UWCClientError):
        logger.error(f"UWC client error while {context}: {str(e)}")
        return HTTPException(
            status_code=500,
            detail={
                "error": "ai_request_failed",
                "message": f"Failed to {context}. Please try again.",
                "context": context
            }
        )
    
    else:
        logger.exception(f"Unexpected error while {context}")
        return HTTPException(
            status_code=500,
            detail={
                "error": "internal_error",
                "message": "An unexpected error occurred. Please contact support.",
                "context": context
            }
        )

# Usage in routes:
from app.services.uwc_error_handler import handle_uwc_error

@router.post("/calls/{call_id}/analyze")
async def analyze_call(call_id: str, request: Request, db: Session = Depends(get_db)):
    try:
        tenant_id = request.state.tenant_id
        result = await uwc_client.submit_asr_batch(
            company_id=tenant_id,
            request_id=request.state.trace_id,
            audio_urls=[...]
        )
        return result
    except Exception as e:
        raise handle_uwc_error(e, "analyzing call")
```

**Effort**: 1 hour

---

### **Gap 5: Missing Idempotency for UWC Webhooks** 🟡 **HIGH PRIORITY**

**Problem**: UWC webhooks (`/webhooks/uwc/*`) exist but may not be fully idempotent.

**Current State** (`app/routes/webhooks/uwc.py`):
```python
@router.post("/webhooks/uwc/asr_complete")
@with_idempotency  # ← Decorator exists, but does it work correctly?
async def handle_asr_complete(webhook_data: UWCASRWebhook):
    # Store transcript
    # What if UWC sends duplicate webhook?
```

**Risk**:
- ❌ Duplicate webhooks create duplicate records
- ❌ Race conditions on concurrent webhooks
- ❌ No validation of webhook authenticity

**Fix Required**:

1. **Verify HMAC signature** (already exists, ensure it's enforced):
```python
from app.routes.webhooks.uwc import verify_uwc_signature

@router.post("/webhooks/uwc/asr_complete")
async def handle_asr_complete(
    request: Request,
    webhook_data: UWCASRWebhook,
    db: Session = Depends(get_db)
):
    # 1. Verify HMAC signature
    await verify_uwc_signature(request)
    
    # 2. Check idempotency (use uwc_job_id as key)
    existing = db.query(CallTranscript)\
        .filter_by(uwc_job_id=webhook_data.job_id)\
        .first()
    
    if existing:
        logger.info(f"Duplicate UWC webhook for job {webhook_data.job_id}, returning 200")
        return {"status": "already_processed"}
    
    # 3. Process webhook
    transcript = CallTranscript(
        id=str(uuid.uuid4()),
        call_id=webhook_data.call_id,
        tenant_id=webhook_data.company_id,
        uwc_job_id=webhook_data.job_id,
        transcript_text=webhook_data.transcript,
        speaker_labels=webhook_data.speaker_labels,
        confidence_score=webhook_data.confidence
    )
    db.add(transcript)
    db.commit()
    
    return {"status": "processed"}
```

2. **Add database constraint** to prevent duplicates:
```python
# In CallTranscript model
__table_args__ = (
    Index('ix_transcripts_tenant_call', 'tenant_id', 'call_id'),
    Index('ix_transcripts_uwc_job', 'uwc_job_id', unique=True),  # ← Unique constraint
)
```

**Effort**: 30 minutes

---

### **Gap 6: No Repository Pattern for Tenant-Scoped Queries** 🟢 **MEDIUM PRIORITY**

**Problem**: Every route manually adds `tenant_id` filter, easy to forget.

**Current Pattern** (repeated everywhere):
```python
@router.get("/calls")
async def get_calls(request: Request, db: Session = Depends(get_db)):
    tenant_id = request.state.tenant_id
    calls = db.query(Call).filter_by(company_id=tenant_id).all()  # Manual filter
    return calls
```

**Risk**:
- ❌ Easy to forget tenant filter (data leak)
- ❌ Code duplication
- ❌ Hard to audit

**Fix Required** (Optional but recommended):
```python
# app/repositories/base.py
from sqlalchemy.orm import Session
from fastapi import Request

class TenantScopedRepository:
    """Base repository that automatically scopes queries by tenant."""
    
    def __init__(self, db: Session, request: Request):
        self.db = db
        self.tenant_id = request.state.tenant_id
    
    def query(self, model):
        """Return query pre-filtered by tenant_id."""
        # Assumes all models have 'company_id' or 'tenant_id' column
        tenant_column = getattr(model, 'company_id', None) or getattr(model, 'tenant_id', None)
        if tenant_column is None:
            raise ValueError(f"Model {model.__name__} has no tenant_id or company_id column")
        
        return self.db.query(model).filter(tenant_column == self.tenant_id)

# app/repositories/call_repository.py
from app.repositories.base import TenantScopedRepository
from app.models.call import Call

class CallRepository(TenantScopedRepository):
    """Repository for Call model with tenant scoping."""
    
    def get_by_id(self, call_id: int):
        """Get call by ID (automatically scoped to tenant)."""
        return self.query(Call).filter_by(call_id=call_id).first()
    
    def list_all(self):
        """List all calls (automatically scoped to tenant)."""
        return self.query(Call).all()
    
    def list_unassigned_booked(self):
        """List unassigned booked calls (automatically scoped to tenant)."""
        return self.query(Call)\
            .filter_by(assigned_rep_id=None, booked=True)\
            .order_by(Call.created_at.desc())\
            .all()

# Usage in routes:
from app.repositories.call_repository import CallRepository

@router.get("/calls")
async def get_calls(
    request: Request,
    db: Session = Depends(get_db)
):
    repo = CallRepository(db, request)
    calls = repo.list_all()  # Automatically filtered by tenant
    return calls

@router.get("/call/{call_id}")
async def get_call_details(
    request: Request,
    call_id: int,
    db: Session = Depends(get_db)
):
    repo = CallRepository(db, request)
    call = repo.get_by_id(call_id)  # Automatically filtered by tenant
    if not call:
        raise HTTPException(404, "Call not found")
    return call
```

**Benefits**:
- ✅ Impossible to forget tenant filter
- ✅ Single source of truth for queries
- ✅ Easy to add caching later
- ✅ Easy to audit (all queries go through repository)

**Effort**: 2 hours (create base + 5 repositories)

---

## 📋 PHASE 0: BACKEND FOUNDATION HARDENING

### **Timeline: 8 Hours (1 Day)**

| Priority | Task | Time | Blocker for AI? |
|----------|------|------|-----------------|
| **P0** | Fix RBAC imports (all routes) | 30m | ✅ YES |
| **P0** | Fix tenant scoping (JWT not query params) | 1h | ✅ YES |
| **P0** | Add tenant isolation tests | 1h | ✅ YES |
| **P1** | Create AI data models (6 tables) | 2h | ✅ YES |
| **P1** | Generate Alembic migration | 30m | ✅ YES |
| **P1** | Add UWC error handling pattern | 1h | ✅ YES |
| **P2** | Verify UWC webhook idempotency | 30m | ⚠️ RECOMMENDED |
| **P3** | Add repository pattern (optional) | 2h | ❌ NO |

**Critical Path (Must Do)**: P0 + P1 = 6 hours  
**Recommended**: P0 + P1 + P2 = 6.5 hours  
**Full Hardening**: All = 8 hours

---

## ✅ ACCEPTANCE CRITERIA (Phase 0 Complete)

Before building AI endpoints, backend must have:

### **Security** ✅
- [ ] All routes import and enforce RBAC decorators
- [ ] All routes use `request.state.tenant_id` from JWT (not query params)
- [ ] Cross-tenant access returns 403 Forbidden
- [ ] Tests prove tenant isolation works

### **Data Models** ✅
- [ ] `call_transcripts` table exists with tenant scoping
- [ ] `call_analysis` table exists with tenant scoping
- [ ] `rag_documents` table exists with tenant scoping
- [ ] `rag_queries` table exists with tenant scoping
- [ ] `followup_drafts` table exists with tenant scoping
- [ ] `personal_clone_jobs` table exists with tenant scoping
- [ ] Alembic migration applied to dev database

### **Error Handling** ✅
- [ ] UWC error handler utility exists
- [ ] All UWC errors return structured JSON responses
- [ ] 503 for UWC unavailable, 429 for rate limits, 500 for unexpected

### **Idempotency** ✅
- [ ] UWC webhooks check for duplicate `uwc_job_id`
- [ ] Database constraints prevent duplicate records
- [ ] HMAC signature verification enforced

### **Testing** ✅
- [ ] Tenant isolation tests pass
- [ ] RBAC enforcement tests pass
- [ ] UWC error handling tests pass
- [ ] Webhook idempotency tests pass

---

## 🚀 RECOMMENDATION

### **START WITH PHASE 0 (Backend Foundation Hardening)**

**Why This Is The Optimal Next Step:**

1. **Security First**: Fixes critical RBAC and multi-tenancy vulnerabilities
2. **Production-Ready**: Ensures APIs are bulletproof before AI features
3. **Efficiency**: Building AI on solid foundation = no rework
4. **Speed**: 6-8 hours now saves weeks of refactoring later

**After Phase 0**: Backend is production-ready, AI endpoints can be built safely.

---

## 📊 NEXT STEPS

### **This Session (6 Hours)**

**Hour 1-2: Security Fixes**
1. ✅ Fix RBAC imports on all routes
2. ✅ Change tenant scoping from query params to JWT
3. ✅ Add tenant isolation tests

**Hour 3-4: Data Models**
4. ✅ Create 6 AI data models
5. ✅ Generate Alembic migration
6. ✅ Apply migration to dev database

**Hour 5-6: Error Handling**
7. ✅ Create UWC error handler utility
8. ✅ Verify UWC webhook idempotency
9. ✅ Add error handling tests

### **Next Session (After Phase 0)**

**Build AI Endpoints** (with solid foundation):
- RAG query endpoint (`POST /rag/query`)
- Call analysis endpoint (`POST /calls/{id}/analyze`)
- Document upload endpoint (`POST /documents/upload`)
- Follow-up draft endpoint (`POST /followups/draft`)
- Personal clone training (`POST /reps/{id}/train-clone`)

---

## 🎯 DECISION

**YES, Phase 0 (Backend Foundation Hardening) is the optimal next step.**

**Scope**: Backend structural/foundational/architectural work ONLY (no frontend).

**Goal**: Production-ready APIs with bulletproof multi-tenancy, security, and observability.

**Timeline**: 6-8 hours (1 day).

**After Phase 0**: Ready to build AI endpoints safely.

---

**Ready to start Phase 0 now?**



