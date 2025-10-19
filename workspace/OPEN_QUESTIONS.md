# Open Questions & Blockers

**Project**: OttoAI Platform  
**Last Updated**: October 8, 2025  
**Phase**: Week 1 - Backend Hardening

---

## 🔴 Critical Blockers

### Q1: UWC Staging Environment Access
**Category**: External Dependency  
**Blocking**: I001 integration testing, Week 3 deliverables  
**Question**: When will UWC staging credentials be available?

**Context**:
- UWC client (`app/services/uwc_client.py`) is implemented and ready
- Cannot test against real UWC staging environment without credentials
- Need the following from UWC team:
  - `UWC_BASE_URL` (staging)
  - `UWC_API_KEY` (staging)
  - `UWC_HMAC_SECRET` (for webhook verification)
  - Sample audio files for ASR testing
  - Expected response formats for validation

**Impact**:
- Integration testing blocked
- Cannot validate HMAC signature implementation
- Cannot measure actual latency/performance
- Week 3 deliverables at risk

**Required By**: End of Week 2 (October 15, 2025)

**Action Items**:
- [ ] Reach out to UWC team for staging access
- [ ] Request API documentation and sample payloads
- [ ] Schedule integration testing session
- [ ] Validate contract test plan against actual API

---

## 🟡 High Priority Questions

### Q2: RBAC Role Definitions and Permissions Matrix
**Category**: Requirements Clarification  
**Blocking**: Complete RBAC implementation  
**Question**: What is the complete permissions matrix for each role?

**Context**:
- RBAC decorators implemented: `@require_role("exec", "manager", "csr", "rep")`
- Need to define which endpoints require which roles
- Current assumptions:
  - **exec**: Full access (company settings, billing, user management)
  - **manager**: Team management, reporting, analytics
  - **csr**: Call handling, follow-ups, customer data
  - **rep**: Own calls, own follow-ups, own schedule

**Questions**:
1. Can managers create/delete users?
2. Can CSRs access all company calls or only assigned ones?
3. Can reps view other reps' performance metrics?
4. Who can access company-wide analytics?
5. Who can modify company settings (quiet hours, opt-out lists)?

**Impact**:
- Cannot finalize RBAC decorator placement
- Risk of over-permissive or under-permissive access
- May need to refactor after clarification

**Required By**: End of Week 1 (October 11, 2025)

**Action Items**:
- [ ] Review with product team
- [ ] Document permissions matrix
- [ ] Update RBAC implementation
- [ ] Add permission tests for each role

---

### Q3: Tenant ID vs Company ID Terminology
**Category**: Data Model Clarification  
**Blocking**: None (working assumption in place)  
**Question**: Should we standardize on `tenant_id` or `company_id`?

**Context**:
- Database models use `company_id`
- Middleware and JWT claims use `tenant_id` (from Clerk's `org_id`)
- Current implementation maps: `tenant_id` (JWT) → `company_id` (DB)
- This works but creates confusion in code

**Questions**:
1. Should we migrate database to use `tenant_id` instead of `company_id`?
2. Or should we standardize on `company_id` everywhere?
3. What's the long-term plan for multi-tenancy naming?

**Impact**:
- Code readability and maintainability
- Future refactoring effort if we change
- Documentation clarity

**Recommendation**: Standardize on `tenant_id` throughout codebase

**Action Items**:
- [ ] Decide on terminology
- [ ] Plan migration if needed
- [ ] Update documentation

---

## 🟢 Medium Priority Questions

### Q4: UWC Webhook HMAC Specification
**Category**: Integration Specification  
**Blocking**: I002 webhook verification  
**Question**: What is the exact HMAC specification for UWC webhooks?

**Context**:
- Implemented HMAC generation for Otto→UWC requests
- Need specification for verifying UWC→Otto webhooks
- Current placeholder implementation in `app/services/uwc_client.py`

**Questions**:
1. What hashing algorithm? (assuming SHA256)
2. What is the message format? (timestamp:payload or different?)
3. Which header contains the signature? (assuming `X-UWC-Signature`)
4. Is there a timestamp validation window?
5. How to handle signature verification failures?

**Impact**:
- Webhook security incomplete
- Cannot implement I002 fully
- Week 4 deliverables may be affected

**Required By**: End of Week 3 (October 22, 2025)

**Action Items**:
- [ ] Request HMAC specification from UWC
- [ ] Implement verification function
- [ ] Add webhook signature tests
- [ ] Document webhook security

---

### Q5: Rate Limiting Strategy for UWC Calls
**Category**: Performance & Cost  
**Blocking**: None (defaults in place)  
**Question**: What are the rate limits and cost implications for UWC API calls?

**Context**:
- UWC client has retry logic and backoff
- No rate limiting on Otto side for UWC calls
- Need to understand:
  - UWC API rate limits (requests/minute, burst)
  - Cost per API call (ASR, RAG, training)
  - SLA expectations (latency, availability)

**Questions**:
1. What are UWC's rate limits per endpoint?
2. Should we implement client-side rate limiting?
3. What's the cost per ASR minute?
4. What's the cost per RAG query?
5. Should we implement request queuing for high-volume scenarios?

**Impact**:
- Cost management
- Performance optimization
- User experience (latency)

**Required By**: End of Week 3 (October 22, 2025)

**Action Items**:
- [ ] Get rate limit specifications from UWC
- [ ] Implement client-side rate limiting if needed
- [ ] Add cost tracking metrics
- [ ] Document rate limits in README

---

### Q6: Database Migration Strategy
**Category**: DevOps  
**Blocking**: None (migrations work)  
**Question**: What's the rollback strategy for database migrations?

**Context**:
- Created migration: `002_add_performance_indexes.py`
- Alembic migrations are in place
- Need to clarify:
  - Rollback procedure for production
  - Testing migrations before production
  - Backup strategy

**Questions**:
1. Do we test migrations in staging first?
2. What's the rollback SLA?
3. Who approves production migrations?
4. Should we implement blue-green deployment for schema changes?

**Impact**:
- Production stability
- Deployment confidence
- Incident response time

**Required By**: Before production deployment (Week 8)

**Action Items**:
- [ ] Document migration rollback procedure
- [ ] Add migration testing to CI/CD
- [ ] Create migration approval process
- [ ] Test rollback scenarios

---

## 🔵 Low Priority Questions

### Q7: Logging Retention and Aggregation
**Category**: Observability  
**Blocking**: None  
**Question**: Where should logs be aggregated and how long should they be retained?

**Context**:
- Structured JSON logging implemented
- No log aggregation service configured
- Local logs may not be sufficient for production

**Questions**:
1. Should we use CloudWatch, DataDog, or other service?
2. What's the log retention policy?
3. Should we implement log sampling for high-volume endpoints?
4. What's the budget for log storage?

**Impact**:
- Debugging capability
- Compliance requirements
- Cost management

**Required By**: Before production deployment (Week 8)

---

### Q8: Test Data Generation Strategy
**Category**: Testing  
**Blocking**: None  
**Question**: Should we implement a test data factory for consistent testing?

**Context**:
- Tests currently create data inline
- No shared test data fixtures
- Could benefit from factory pattern

**Questions**:
1. Should we use factory_boy or similar library?
2. Should we have a test data seed script?
3. How to handle test data cleanup?

**Impact**:
- Test maintainability
- Test execution speed
- Test reliability

**Required By**: End of Week 2 (October 15, 2025)

---

## 📋 Question Tracking

| ID | Priority | Status | Owner | Due Date |
|----|----------|--------|-------|----------|
| Q1 | Critical | Open | UWC Team | Oct 15 |
| Q2 | High | Open | Product Team | Oct 11 |
| Q3 | High | Open | Tech Lead | Oct 11 |
| Q4 | Medium | Open | UWC Team | Oct 22 |
| Q5 | Medium | Open | UWC Team | Oct 22 |
| Q6 | Medium | Open | DevOps Team | Nov 5 |
| Q7 | Low | Open | DevOps Team | Nov 5 |
| Q8 | Low | Open | Engineering Team | Oct 15 |

---

## 🔄 Resolution Process

1. **Critical Questions**: Daily standup discussion, escalate to leadership if blocked
2. **High Priority**: Weekly planning meeting, assign owner immediately
3. **Medium Priority**: Bi-weekly review, document decisions
4. **Low Priority**: Monthly review, nice-to-have improvements

---

**Last Review**: October 8, 2025  
**Next Review**: October 11, 2025  
**Review Cadence**: Every 3 days during active development


