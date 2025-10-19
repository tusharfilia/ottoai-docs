# UWC Integration Requirements Checklist

**Last Updated**: October 14, 2025  
**Status**: Awaiting UWC Deliverables  
**Target Integration Date**: Week 5 (November 2025)

---

## 🔍 **IMPORTANT CLARIFICATION**

### Received OpenAPI File Analysis

**File Received**: `otto-api-openapi.yaml` (1961 lines)  
**Analysis**: This file documents **Otto's existing APIs**, NOT UWC's APIs.

**What this file contains:**
- ✅ Otto's call ingestion endpoints (`/api/v1/calls/*`)
- ✅ Otto's file storage endpoints (`/api/v1/storage/*`)
- ✅ Otto's CallRail webhook handlers (`/webhooks/callrail/*`)
- ✅ Otto's temporary transcription service (Deepgram)
- ✅ Otto's frontend-facing API structure

**What this file does NOT contain:**
- ❌ UWC's ASR/transcription endpoints
- ❌ UWC's RAG/vector search endpoints
- ❌ UWC's ML analysis endpoints
- ❌ UWC's personal AI clone endpoints
- ❌ UWC's webhook schemas (UWC → Otto)

### What We Still Need from UWC

**PRIMARY REQUIREMENT**: UWC's OpenAPI specification documenting their API endpoints, schemas, authentication, and integration requirements.

---

## 📋 **CRITICAL DELIVERABLES REQUIRED FROM UWC**

### 🔥 **Priority 1: Critical (Week 5 - Needed Immediately)**

#### 1. **Credentials & Authentication**
- [ ] **UWC API Key** (for Otto→UWC API calls)
- [ ] **UWC Webhook Secret** (for UWC→Otto webhooks, HMAC verification)
- [ ] **UWC Staging Environment URL** (e.g., `https://api-dev.shunyalabs.ai`)
- [ ] **UWC Production Environment URL** (e.g., `https://api.shunyalabs.ai`)
- [ ] **JWT Secret Key** (for token verification)
- [ ] **JWT Token Structure** (claims schema, expiration policy)

#### 2. **OpenAPI Specification**
- [ ] **Complete OpenAPI 3.0 specification file** (YAML or JSON)
- [ ] **Base URLs** for all environments (dev, staging, production)
- [ ] **Authentication schemas** (JWT structure, HMAC signature generation)
- [ ] **All endpoint definitions** with request/response schemas
- [ ] **Error response structures** (400, 401, 403, 404, 429, 500, 502, 503)
- [ ] **Webhook payload schemas** (ASR complete, RAG results, training status, document processed)

#### 3. **Core API Endpoints**

**ASR/Transcription:**
- [ ] `POST /uwc/v1/asr/batch` - Batch audio transcription
- [ ] `GET /uwc/v1/asr/jobs/{job_id}` - Get transcription job status
- [ ] `GET /uwc/v1/calls/{call_id}/transcript` - Retrieve transcript
- [ ] `GET /uwc/v1/calls/{call_id}/diarization` - Get speaker diarization

**RAG/Ask Otto:**
- [ ] `POST /uwc/v1/rag/query` - Natural language queries
- [ ] `POST /uwc/v1/rag/documents/index` - Index documents
- [ ] `DELETE /uwc/v1/rag/documents/{doc_id}` - Delete document
- [ ] `POST /uwc/v1/rag/reindex` - Reindex vectors

**ML Analysis:**
- [ ] `POST /uwc/v1/ml/analyze` - Trigger ML analysis
- [ ] `GET /uwc/v1/ml/analyses/{call_id}` - Get analysis results
- [ ] `GET /uwc/v1/ml/lead-classification/{call_id}` - Lead classification
- [ ] `GET /uwc/v1/ml/objections/{call_id}` - Objection detection
- [ ] `GET /uwc/v1/ml/sop-analysis/{call_id}` - SOP compliance
- [ ] `GET /uwc/v1/ml/coaching/{call_id}` - Coaching feedback
- [ ] `GET /uwc/v1/ml/rehash-score/{call_id}` - Rehash scoring

#### 4. **Webhook Endpoints (UWC → Otto)**
- [ ] `POST /webhooks/uwc/asr-complete` - ASR completion notifications
- [ ] `POST /webhooks/uwc/rag-results` - RAG query results
- [ ] `POST /webhooks/uwc/training-status` - Training job status updates
- [ ] `POST /webhooks/uwc/document-processed` - Document processing status

#### 5. **Testing & Validation**
- [ ] **Staging API Keys** (for development/testing)
- [ ] **Sample Audio Files** (3 test files: 5min, 3min, 10min calls)
- [ ] **Expected Transcripts** (known-good transcription results)
- [ ] **RAG Q&A Samples** (3 sample questions with expected answers)
- [ ] **Sample Webhook Payloads** (for all 4 webhook types)

---

### ⚡ **Priority 2: High (Week 6 - Needed for Production)**

#### 6. **Performance & SLAs**
- [ ] **Latency Targets** (P50, P95, P99 for each endpoint)
- [ ] **Rate Limits** (requests/minute, burst limits, hourly caps)
- [ ] **Timeout Settings** (per endpoint type)
- [ ] **Retry Policies** (exponential backoff, max retries)
- [ ] **Circuit Breaker Thresholds** (failure rates, recovery time)

#### 7. **Security & Compliance**
- [ ] **Encryption Standards** (TLS version, cipher suites)
- [ ] **Data Storage Locations** (regions, compliance certifications)
- [ ] **Access Controls** (role-based permissions, tenant isolation)
- [ ] **Audit Logging** (what's logged, retention period)
- [ ] **Data Retention Policies** (audio, transcripts, embeddings, logs)
- [ ] **GDPR Compliance** (deletion SLA, export capability, consent management)

#### 8. **Personal AI Clone APIs**
- [ ] `POST /uwc/v1/clones/{rep_id}/train` - Train personal clone
- [ ] `GET /uwc/v1/clones/{rep_id}/status` - Get training status
- [ ] `POST /uwc/v1/clones/{rep_id}/generate` - Generate content
- [ ] `GET /uwc/v1/clones/{rep_id}/profile` - Get clone profile

#### 9. **Summarization APIs**
- [ ] `POST /uwc/v1/summaries/daily` - Generate daily recap
- [ ] `POST /uwc/v1/summaries/appointment` - Generate appointment summary
- [ ] `POST /uwc/v1/summaries/prep` - Generate prep brief
- [ ] `GET /uwc/v1/summaries/{rep_id}/history` - Get summary history

#### 10. **Follow-up APIs**
- [ ] `POST /uwc/v1/followups/draft` - Generate follow-up draft
- [ ] `POST /uwc/v1/followups/nurture` - Generate nurture follow-up (CSR)
- [ ] `POST /uwc/v1/followups/rehash` - Generate rehash follow-up (Rep)

---

### 📈 **Priority 3: Medium (Week 7 - Nice to Have)**

#### 11. **Observability & Monitoring**
- [ ] **Health Check Endpoints** (`/health`, `/health/db`, `/health/redis`, `/health/milvus`)
- [ ] **Correlation Headers** (X-Request-ID, X-Trace-ID, X-Span-ID)
- [ ] **Structured Logging** (JSON format, required fields)
- [ ] **Metrics Export** (Prometheus-compatible metrics)
- [ ] **Alert Thresholds** (error rates, latency, availability)

#### 12. **Documentation**
- [ ] **Integration Guide** (setup instructions, configuration)
- [ ] **API Reference** (detailed endpoint documentation)
- [ ] **Code Examples** (Python, JavaScript, cURL)
- [ ] **Troubleshooting Guide** (common errors, solutions)
- [ ] **Best Practices** (optimization tips, common pitfalls)

#### 13. **Advanced Features**
- [ ] **SOP Management APIs** (configure stages, track compliance)
- [ ] **Analytics APIs** (performance metrics, rep analytics, objection analytics)
- [ ] **Batch Processing** (bulk operations, background jobs)
- [ ] **Webhook Retry Logic** (retry attempts, backoff strategy)

---

### 🔧 **Priority 4: Low (Week 8 - Future Enhancements)**

#### 14. **Versioning & Deployment**
- [ ] **API Versioning Strategy** (path-based, header-based)
- [ ] **Deprecation Policy** (notice period, sunset dates)
- [ ] **Backward Compatibility** (version support timeline)
- [ ] **Blue-Green Deployment** (zero-downtime releases)
- [ ] **Feature Flags** (gradual rollout capability)
- [ ] **Rollback Plan** (automatic rollback triggers)

#### 15. **Support & Escalation**
- [ ] **Support Tiers** (L1, L2, L3 response times)
- [ ] **On-Call Contacts** (24/7 escalation path)
- [ ] **Status Page** (uptime monitoring, incident notifications)
- [ ] **Maintenance Windows** (scheduled downtime, notification process)
- [ ] **SLA Commitments** (99.9% uptime target)

---

## 🎯 **IMMEDIATE ACTION ITEMS**

### For UWC Team:
1. ✅ **Review the attached OpenAPI specification template** (`UWC_API_SPECIFICATION_REQUIRED.yaml`)
2. ✅ **Provide your complete OpenAPI specification** matching the template structure
3. ✅ **Confirm staging environment availability** and provide credentials
4. ✅ **Share sample test data** (audio files, expected outputs, webhook payloads)
5. ✅ **Confirm timeline** for delivering Priority 1 items (target: by end of Week 4)

### For Otto Team:
1. ⏳ **Complete Week 6 (Observability)** - In Progress
2. ⏳ **Deploy to staging** - Pending UWC credentials
3. ⏳ **Prepare UWC integration layer** - Ready for credentials
4. ⏳ **Set up contract testing** - Waiting for UWC OpenAPI spec
5. ⏳ **Configure monitoring** - Ready for UWC endpoints

---

## 📊 **INTEGRATION READINESS STATUS**

### Otto Side (Ready ✅)
- ✅ Database models for AI features (transcripts, analyses, RAG, clones)
- ✅ API endpoints for frontend integration
- ✅ RBAC and multi-tenancy enforcement
- ✅ Idempotency and error handling
- ✅ Observability (Sentry, Prometheus, Grafana)
- ✅ Staging environment deployed
- ✅ CI/CD pipeline configured
- ✅ Load testing suite ready

### UWC Side (Pending ⏳)
- ⏳ OpenAPI specification
- ⏳ Staging credentials
- ⏳ API endpoints availability
- ⏳ Webhook endpoint URLs
- ⏳ Sample test data
- ⏳ Performance SLAs confirmation
- ⏳ Security compliance documentation

---

## 📞 **CONTACT INFORMATION**

**Otto Team Lead**: Tushar Mehrotra  
**Email**: [your-email]  
**Preferred Communication**: Email, Slack  
**Timezone**: [your-timezone]  

**UWC Team Lead**: [TBD]  
**Email**: [TBD]  
**Preferred Communication**: [TBD]  
**Timezone**: [TBD]  

---

## 📅 **TIMELINE**

| Week | Otto Focus | UWC Deliverables Needed |
|------|-----------|------------------------|
| **Week 4** (Current) | Observability, API docs | OpenAPI spec, credentials |
| **Week 5** | UWC Integration | Staging environment access |
| **Week 6** | Testing & validation | Sample data, webhook testing |
| **Week 7** | Performance tuning | Production credentials |
| **Week 8** | Production deployment | Go-live support |

---

## ✅ **SUCCESS CRITERIA**

### Week 5 (UWC Integration)
- [ ] All Priority 1 items delivered by UWC
- [ ] Successful API call to UWC staging (ASR, RAG, ML)
- [ ] Webhook integration tested (ASR complete, RAG results)
- [ ] Contract tests passing (request/response validation)
- [ ] Performance SLAs validated (latency, throughput)

### Week 8 (Production Ready)
- [ ] All Priority 1 & 2 items delivered
- [ ] End-to-end integration tests passing
- [ ] Load tests meeting performance targets
- [ ] Security audit completed
- [ ] Production credentials configured
- [ ] Monitoring and alerting operational
- [ ] Runbook and documentation complete

---

**Next Steps**: Review this checklist with UWC team and confirm delivery timeline for Priority 1 items.


