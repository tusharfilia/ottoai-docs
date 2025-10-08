# OTTO MASTER CONTEXT AND READINESS SUMMARY
_Last updated: October 2025_  
_Author: Tushar Mehrotra_

## 1. Platform Overview
Otto is a multi-product AI sales platform for home-service businesses (roofing, HVAC, solar, plumbing).  
It provides voice intelligence, contextual coaching, and automation across:

| Product | Interface | Core Purpose |
|----------|------------|---------------|
| Executive Dashboard | Web (Nuxt 3) | Full-company visibility, Otto GPT insights, AI coaching, KPIs |
| Sales Rep App | Expo React Native | On-site call recording, follow-ups, AI coach |
| Receptionist Web App | Browser | Call intake, missed-call recovery, follow-up pipeline |
| Backend (API) | FastAPI + Postgres + Redis | Multi-tenant orchestration, ASR + RAG integration, metrics |

## 2. Current Foundation Status (post-validation)

| Area | Status | Notes |
|------|--------|-------|
| Multi-tenancy | ✅ Implemented | Tenant middleware + DB scoping |
| RBAC | ✅ | Decorators for Exec / Manager / CSR / Rep |
| Idempotency | ✅ | Webhook & POST/PUT key store |
| Observability | ✅ | Structured logs + metrics + x-request-id |
| Real-time infra | ✅ | Redis pub/sub + WebSockets |
| Quiet hours / Opt-outs | ✅ | 9 PM – 8 AM local, human override |
| Data model indexes | ✅ | Migrations applied |
| Security | ✅ | CORS, rate limits, secret scanning |
| RAG PII Hygiene | ⚠️ Partial | No redaction before Llama; relies on UWC delete API |

_Overall Foundation Score: 8.1 / 10 — production-ready with minor gaps_

## 3. Division of Responsibilities
Always show details
from pathlib import Path

content = """# OTTO MASTER CONTEXT AND READINESS SUMMARY
_Last updated: October 2025_  
_Author: Tushar Mehrotra_

---

## 1. Platform Overview
Otto is a multi-product AI sales platform for home-service businesses (roofing, HVAC, solar, plumbing).  
It provides voice intelligence, contextual coaching, and automation across four products plus the backend:

| Product | Interface | Core Purpose |
|---|---|---|
| **Executive Dashboard** | Web (Nuxt 3) | Company-wide visibility, Otto GPT insights, AI coaching, KPIs, pipeline heatmaps |
| **Sales Rep App** | Expo React Native | On-site call/meeting capture, geo-fenced recording, AI coach, follow-ups |
| **Receptionist Web App** | Browser | Inbound call intake, missed-call recovery, follow-up pipeline, coaching cues |
| **(Optional) Executive Mobile** | Expo React Native | At-a-glance insights, approvals, notifications, Ask Otto on the go |
| **Backend (API)** | FastAPI + Postgres + Redis | Multi-tenant orchestration, ASR/RAG integrations, metrics, webhooks |

Key external services: **UWC/Shunya** (batch ASR, RAG/Ask Otto, personal clone, follow-ups), **Twilio** (SMS/voice), **CallRail** (call ingestion), **Slack** (insight delivery).

---

## 2. Current Foundation Status (post-validation)

| Area | Status | Notes |
|---|---|---|
| **Multi-tenancy** | ✅ Implemented | Tenant middleware + DB scoping on all queries |
| **RBAC** | ✅ | Role decorators for Exec / Manager / CSR / Rep |
| **Idempotency** | ✅ | Webhook & POST/PUT key store with dedupe |
| **Observability** | ✅ | Structured JSON logs, tracing, `x-request-id` propagation |
| **Real-time infra** | ✅ | Redis pub/sub + WebSockets (Phase 1 uses batch ASR) |
| **Quiet hours / Opt-outs** | ✅ | 9 PM–8 AM company-local; human override available |
| **Data model indexes** | ✅ | Performance indices added; ensure applied to prod |
| **Security** | ✅ | CORS, rate limits, secret scanning, no hardcoded secrets |
| **RAG PII Hygiene** | ⚠️ Partial | No redaction before Llama (per UWC); rely on UWC deletion API |

_Overall Foundation Score: **8.1 / 10** — production-ready with minor gaps._

---

## 3. Division of Responsibilities

| Domain | Otto (Internal Team) | UWC / Shunya Labs |
|---|---|---|
| Backend API, tenancy, RBAC | ✅ |  |
| Frontend apps (Exec/CSR/Rep) | ✅ |  |
| Webhook handlers (idempotent) | ✅ |  |
| Ask Otto UI & orchestration | ✅ |  |
| Batch ASR processing |  | ✅ |
| RAG inference (Llama backend) |  | ✅ |
| Follow-Up AI + Personal Clone (model) | Shared UX/API | ✅ (model-side execution) |
| Voice intelligence / reasoning stack |  | ✅ |
| Observability dashboards | ✅ | Shared metrics feed |
| PII deletion API / retention |  | ✅ (to be delivered) |

---

## 4. Items Still Required from UWC (pre–production hardening)
1. **SLA / Limits** — numeric p50/p95 latency per endpoint, sustained/burst RPS, payload caps, 429 behavior.  
2. **Error / Retry / Timeout policy** — retryable vs non-retryable codes; server/client timeouts.  
3. **Versioning & Deprecation** — path/header version, notice period, sunset headers.  
4. **Observability hooks** — correlation headers, healthcheck URLs, minimal log fields.  
5. **Staging credentials & golden samples** — API keys, sample audio + expected transcripts; sample RAG Q&A.  
6. **RAG index lifecycle** — upsert/replace semantics, refresh latency, deletion APIs (tenant/rep/meeting), retention/erasure SLAs.  
7. **Maintenance & escalation** — planned windows, on-call contacts, support hours/time zone.

> None of the above block development; all are required before production go-live.

---

## 5. Otto Internal Prep Steps (before/while building)
1. **Contract tests & mocks** — generate JSON Schemas from UWC OpenAPI; pytest against mocks → staging.  
2. **Feature flags & envs** — `UWC_BASE_URL`, `UWC_API_KEY`, `UWC_WEBHOOK_SECRET`, `UWC_VERSION`, `USE_UWC_STAGING`.  
3. **Context Scope Manager** — enforce `{tenant_id, user_id, role, rep_id?, meeting_id?}` on every Ask Otto call. Hard-fail on missing/mismatched scope.  
4. **Webhook hardening** — HMAC verification (placeholder until spec), idempotency store, retry behavior aligned to UWC.  
5. **PII governance** — no redaction pre-RAG; implement tenant erasure workflow that calls UWC deletion APIs when available.  
6. **UI guardrails** — Phase 1 = **batch ASR only**; “draft-before-send” for AI follow-ups by default.  
7. **Observability** — record per-endpoint latency (p50/p95), error rates, 429s; propagate `x-request-id`.  
8. **Security** — secrets in vault, per-tenant rate limits, strict CORS, audit logging for sensitive actions.

---

## 6. Sprint Plan (8 Weeks)

| Week | Phase | Focus | Primary Deliverables |
|---|---|---|---|
| 1–2 | **Phase 1** | Tenancy/RBAC hardening | Middleware audit, role decorators, cross-tenant tests |
| 2–3 | **Phase 1** | UWC client & webhooks scaffold | Typed client w/ headers, HMAC placeholder, idempotency store |
| 3–4 | **Phase 2** | RAG substrate / indexing | Vector schema (company/rep/meeting), indexing pipeline, deletion hooks |
| 4–5 | **Phase 3** | Follow-ups v1 (draft-only) | Draft storage, quiet-hours guard, approval loop, API + tests |
| 5–6 | **Phase 3** | Personal Clone v1 | Short-form upload, storage, training queue, status tracking |
| 6–7 | **Phase 4** | Observability & security | Per-route metrics, SLO alerts, audit logs, rate-limit tests |
| 7–8 | **Phase 5** | Contract tests & QA | All contract tests pass on staging; dashboards green; go/no-go review |

---

## 7. Critical & High-Priority Tickets (initial set)

| ID | Priority | Area | Description | Owner |
|---|---|---|---|---|
| **B001** | Critical | Backend Core | Tenant validation middleware audit + unit tests | Otto |
| **B002** | Critical | Backend Core | Role decorators for Exec/CSR/Rep routes | Otto |
| **I001** | Critical | Integrations | UWC client (typed) with auth headers & retries | Otto |
| **I002** | Critical | Integrations | Webhook HMAC verification (placeholder) | Otto |
| **R001** | Critical | RAG | Vector schema: company/rep/meeting keys + metadata | Otto |
| **R002** | High | RAG | Indexing pipeline + metadata attachments | Otto |
| **F001** | High | Follow-ups | Draft storage + human approval workflow | Otto |
| **P001** | High | Personal Clone | Short-form media upload + queue | Otto |
| **O001** | High | Observability | Per-route metrics / dashboards (latency, error, 429) | Otto |
| **S001** | High | Security | Audit logging + rate-limit test coverage | Otto |

> Full backlog lives in `TICKET_BACKLOG.md` and is updated as audits evolve.

---

## 8. Integration Contract Testing (Otto ↔ UWC)

**Reference:** `CONTRACT_TEST_PLAN.md`

Scope:
- Validate every Otto→UWC call and UWC→Otto webhook against schema.  
- Run with mocks first; switch to UWC staging via env flag.  
- Collect metrics: p50/p95 latency, error rate; success ≥99% for steady-state tests.  
- Required pass before go/no-go.

---

## 9. Go / No-Go Criteria (Staging → Production)

| Category | Condition | Status |
|---|---|---|
| **Env Readiness** | Staging URLs + creds configured | ✅ |
| **API Readiness** | Endpoints functional, idempotent, scoped | ✅ |
| **Observability** | `x-request-id` propagation, dashboards online | ⚙️ In progress |
| **Security** | Token rotation, webhook signature verification | ⚙️ In progress |
| **Tests** | All contract tests pass on staging | ❌ Pending staging creds |
| **Critical Tickets** | Resolved | ⚙️ Active |
| **Sign-off** | Otto + UWC confirm readiness | ⏳ After final UWC items |

_When all are green → production build authorized._

---

## 10. Next Actions (immediate)
1. Begin **Phase 1** (backend hardening + UWC client/webhooks).  
2. Use Cursor to scaffold code + tests for **B001/B002/I001/I002/R001**.  
3. Request final UWC confirmations (SLA/limits, HMAC spec, maintenance contacts).  
4. Prepare contract tests to run on staging upon credential delivery.  
5. Keep this document updated weekly as the single source of truth.

---

## 11. Attachments & Linked Docs
- `TICKET_BACKLOG.md` — prioritized tasks, owners, dependencies.  
- `CONTRACT_TEST_PLAN.md` — endpoints, schemas, error/retry, validation criteria.  
- `INTEGRATION_READINESS_CHECKLIST.md` — environment, security, observability, go/no-go.  
- `FOUNDATION_VALIDATION.md` — baseline platform validation report.  
- **UWC Integration Checklist (Oct 2025)** — partner-provided API overview.  
- UI/UX reference docs for Exec, CSR, Rep applications.

---

### Usage
- Save as: `/docs/workspace/OTTO_MASTER_CONTEXT_AND_READINESS_SUMMARY.md`.  
- Commit to each repo’s docs folder (or link to a single source repo).  
- In Cursor: “Load full context from this file and all linked workspace docs.”  
- In meetings: circulate as the **north star** for scope, sequence, and readiness.
"""
