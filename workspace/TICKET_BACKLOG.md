# OttoAI Platform - Development Ticket Backlog

**Date**: September 22, 2025  
**Source**: BASELINE_AUDIT.md + GOAL_DRIVEN_AUDIT.md  
**Purpose**: Prioritized development tickets derived from audit findings

## Backlog Overview

| ID | Priority | Area | Description | Owner (Otto/UWC) | Est. Effort | Dependency |
|----|----------|------|-------------|------------------|-------------|------------|
| **BACKEND CORE** |
| B001 | Critical | Backend Core | Add tenant validation to all user endpoints | Otto | 2 days | None |
| B002 | Critical | Backend Core | Implement role-based decorators for sensitive operations | Otto | 3 days | B001 |
| B003 | High | Backend Core | Add rep_id and meeting_id scope extraction | Otto | 2 days | B001 |
| B004 | High | Backend Core | Fix cross-tenant company creation vulnerability | Otto | 1 day | B001 |
| B005 | Medium | Backend Core | Apply database performance indexes migration | Otto | 1 day | None |
| B006 | Medium | Backend Core | Implement comprehensive RBAC validation | Otto | 4 days | B002 |
| B007 | Low | Backend Core | Add generic list/detail endpoints for multi-tenancy testing | Otto | 2 days | B001 |
| **INTEGRATIONS** |
| I001 | Critical | Integrations | Create UWC client service with proper headers | UWC | 3 days | None |
| I002 | Critical | Integrations | Implement HMAC webhook verification for UWC | UWC | 2 days | I001 |
| I003 | High | Integrations | Add retry/error handling strategy for UWC API | UWC | 2 days | I001 |
| I004 | High | Integrations | Implement webhook signature verification for Clerk | Otto | 1 day | None |
| I005 | High | Integrations | Add SLA threshold monitoring for UWC | UWC | 2 days | I001 |
| I006 | Medium | Integrations | Create UWC staging integration tests | UWC | 3 days | I001, I002 |
| I007 | Medium | Integrations | Add circuit breaker patterns for external APIs | Otto | 2 days | I003 |
| I008 | Low | Integrations | Enhance error handling for all external API calls | Otto | 2 days | I003 |
| **RAG** |
| R001 | Critical | RAG | Implement vector database integration | Otto | 5 days | None |
| R002 | Critical | RAG | Add document metadata fields to models | Otto | 2 days | None |
| R003 | High | RAG | Create document indexing pipeline | Otto | 4 days | R001, R002 |
| R004 | High | RAG | Implement tenant erasure endpoints | Otto | 3 days | R002 |
| R005 | High | RAG | Add PII redaction function in transcript analyzer | Otto | 2 days | None |
| R006 | Medium | RAG | Create document similarity search API | Otto | 3 days | R001, R003 |
| R007 | Medium | RAG | Implement document versioning system | Otto | 2 days | R002 |
| R008 | Low | RAG | Add document lifecycle management | Otto | 2 days | R003 |
| **FOLLOW-UPS** |
| F001 | Critical | Follow-ups | Create draft storage system | Otto | 3 days | None |
| F002 | High | Follow-ups | Integrate quiet hours guard with messaging | Otto | 2 days | None |
| F003 | High | Follow-ups | Implement human approval workflow | Otto | 4 days | F001 |
| F004 | High | Follow-ups | Add follow-up automation triggers | Otto | 3 days | F001 |
| F005 | Medium | Follow-ups | Create follow-up template system | Otto | 2 days | F001 |
| F006 | Medium | Follow-ups | Add follow-up scheduling system | Otto | 3 days | F001, F002 |
| F007 | Low | Follow-ups | Implement follow-up analytics | Otto | 2 days | F003 |
| **PERSONAL CLONE** |
| P001 | Critical | Personal Clone | Add video upload support for reels/shorts | Otto | 3 days | None |
| P002 | Critical | Personal Clone | Create training job queue system | Otto | 4 days | None |
| P003 | High | Personal Clone | Implement media storage (S3 integration) | Otto | 3 days | P001 |
| P004 | High | Personal Clone | Add training status tracking | Otto | 2 days | P002 |
| P005 | High | Personal Clone | Create media metadata management | Otto | 2 days | P001, P003 |
| P006 | Medium | Personal Clone | Implement training job monitoring | Otto | 2 days | P002, P004 |
| P007 | Medium | Personal Clone | Add media processing pipeline | Otto | 3 days | P001, P003 |
| P008 | Low | Personal Clone | Create training analytics dashboard | Otto | 3 days | P004, P006 |
| **OBSERVABILITY** |
| O001 | High | Observability | Add per-route metrics collection | Otto | 2 days | None |
| O002 | High | Observability | Implement SLA monitoring and alerting | Otto | 3 days | O001 |
| O003 | Medium | Observability | Enhance 429 rate limit handling | Otto | 1 day | None |
| O004 | Medium | Observability | Add business metrics dashboard | Otto | 3 days | O001 |
| O005 | Low | Observability | Implement log aggregation | Otto | 2 days | None |
| O006 | Low | Observability | Add performance profiling | Otto | 2 days | O001 |
| **SECURITY** |
| S001 | High | Security | Implement comprehensive audit logging | Otto | 3 days | None |
| S002 | High | Security | Add tenant-specific data deletion | Otto | 2 days | R004 |
| S003 | Medium | Security | Enhance PII detection patterns | Otto | 2 days | R005 |
| S004 | Medium | Security | Implement data retention policies | Otto | 2 days | S002 |
| S005 | Low | Security | Add security headers middleware | Otto | 1 day | None |
| S006 | Low | Security | Implement API key rotation | Otto | 2 days | None |

## Priority Breakdown

### **Critical (8 tickets)**
- **B001**: Add tenant validation to all user endpoints
- **B002**: Implement role-based decorators for sensitive operations  
- **I001**: Create UWC client service with proper headers
- **I002**: Implement HMAC webhook verification for UWC
- **R001**: Implement vector database integration
- **R002**: Add document metadata fields to models
- **F001**: Create draft storage system
- **P001**: Add video upload support for reels/shorts
- **P002**: Create training job queue system

### **High (15 tickets)**
- **B003**: Add rep_id and meeting_id scope extraction
- **B004**: Fix cross-tenant company creation vulnerability
- **I003**: Add retry/error handling strategy for UWC API
- **I004**: Implement webhook signature verification for Clerk
- **I005**: Add SLA threshold monitoring for UWC
- **R003**: Create document indexing pipeline
- **R004**: Implement tenant erasure endpoints
- **R005**: Add PII redaction function in transcript analyzer
- **F002**: Integrate quiet hours guard with messaging
- **F003**: Implement human approval workflow
- **F004**: Add follow-up automation triggers
- **P003**: Implement media storage (S3 integration)
- **P004**: Add training status tracking
- **P005**: Create media metadata management
- **O001**: Add per-route metrics collection
- **O002**: Implement SLA monitoring and alerting
- **S001**: Implement comprehensive audit logging
- **S002**: Add tenant-specific data deletion

### **Medium (12 tickets)**
- **B005**: Apply database performance indexes migration
- **B006**: Implement comprehensive RBAC validation
- **I006**: Create UWC staging integration tests
- **I007**: Add circuit breaker patterns for external APIs
- **R006**: Create document similarity search API
- **R007**: Implement document versioning system
- **F005**: Create follow-up template system
- **F006**: Add follow-up scheduling system
- **P006**: Implement training job monitoring
- **P007**: Add media processing pipeline
- **O003**: Enhance 429 rate limit handling
- **O004**: Add business metrics dashboard
- **S003**: Enhance PII detection patterns
- **S004**: Implement data retention policies

### **Low (8 tickets)**
- **B007**: Add generic list/detail endpoints for multi-tenancy testing
- **I008**: Enhance error handling for all external API calls
- **R008**: Add document lifecycle management
- **F007**: Implement follow-up analytics
- **P008**: Create training analytics dashboard
- **O005**: Implement log aggregation
- **O006**: Add performance profiling
- **S005**: Add security headers middleware
- **S006**: Implement API key rotation

## Effort Estimation Summary

| Priority | Ticket Count | Total Effort (Days) | Percentage |
|----------|--------------|---------------------|------------|
| Critical | 8 | 28 days | 35% |
| High | 15 | 38 days | 48% |
| Medium | 12 | 30 days | 38% |
| Low | 8 | 18 days | 23% |
| **Total** | **43** | **114 days** | **100%** |

## Owner Distribution

| Owner | Ticket Count | Total Effort (Days) | Percentage |
|-------|--------------|---------------------|------------|
| Otto | 35 | 89 days | 78% |
| UWC | 8 | 25 days | 22% |

## Sprint Planning Recommendations

### **Sprint 1 (2 weeks) - Foundation Security**
- B001: Add tenant validation to all user endpoints (2 days)
- B004: Fix cross-tenant company creation vulnerability (1 day)
- I004: Implement webhook signature verification for Clerk (1 day)
- S001: Implement comprehensive audit logging (3 days)
- O001: Add per-route metrics collection (2 days)
- **Total**: 9 days

### **Sprint 2 (2 weeks) - UWC Integration**
- I001: Create UWC client service with proper headers (3 days)
- I002: Implement HMAC webhook verification for UWC (2 days)
- I003: Add retry/error handling strategy for UWC API (2 days)
- I005: Add SLA threshold monitoring for UWC (2 days)
- **Total**: 9 days

### **Sprint 3 (2 weeks) - RAG Foundation**
- R001: Implement vector database integration (5 days)
- R002: Add document metadata fields to models (2 days)
- R005: Add PII redaction function in transcript analyzer (2 days)
- **Total**: 9 days

### **Sprint 4 (2 weeks) - Follow-ups Pipeline**
- F001: Create draft storage system (3 days)
- F002: Integrate quiet hours guard with messaging (2 days)
- F003: Implement human approval workflow (4 days)
- **Total**: 9 days

### **Sprint 5 (2 weeks) - Personal Clone**
- P001: Add video upload support for reels/shorts (3 days)
- P002: Create training job queue system (4 days)
- P003: Implement media storage (S3 integration) (3 days)
- **Total**: 10 days

## Dependencies Map

```
B001 → B002 → B006
B001 → B003
B001 → B004
I001 → I002 → I006
I001 → I003 → I007
R001 → R003 → R006
R002 → R003
R002 → R004 → S002
F001 → F003
F001 → F004
P001 → P003 → P007
P002 → P004 → P006
O001 → O002
O001 → O004
```

## Risk Mitigation

### **High Risk Dependencies**
1. **UWC Integration** (I001, I002) - External dependency
2. **Vector Database** (R001) - Infrastructure dependency
3. **S3 Integration** (P003) - External service dependency

### **Mitigation Strategies**
1. **Parallel Development**: Start UWC client development while waiting for UWC staging access
2. **Mock Services**: Create mock UWC client for development and testing
3. **Incremental Rollout**: Implement features with feature flags for gradual deployment

## Success Criteria

### **Sprint 1 Success**
- All user endpoints have tenant validation
- Webhook security implemented
- Basic metrics collection working

### **Sprint 2 Success**
- UWC client integrated and tested
- HMAC verification working
- Retry logic implemented

### **Sprint 3 Success**
- Vector database connected
- Document metadata stored
- PII redaction functional

### **Sprint 4 Success**
- Draft storage system operational
- Quiet hours enforcement working
- Human approval workflow functional

### **Sprint 5 Success**
- Video uploads working
- Training jobs processing
- Media storage integrated

## Notes

- **Total Development Time**: ~23 weeks (5.75 months) for full implementation
- **Critical Path**: UWC integration → RAG implementation → Follow-ups pipeline
- **Parallel Work**: Security, observability, and Personal Clone features can be developed in parallel
- **Testing**: Each sprint includes testing and validation phases
- **Deployment**: Features should be deployed incrementally with proper monitoring
