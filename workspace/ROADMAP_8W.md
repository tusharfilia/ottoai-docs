# 📘 ROADMAP_8W.md
_Location: `/docs/workspace/ROADMAP_8W.md`_  
_Last updated: October 2025_  
_Author: Tushar Mehrotra_

---

## 🎯 Purpose
This roadmap defines the **8-week execution plan** for Otto’s backend, integrations, and AI foundations, jointly developed with UWC/Shunya Labs.  
It aligns development sequencing, dependencies, and deliverables for all engineering tracks (backend, integrations, AI/ML, infra, QA).

---

## 🗓️ 8-Week Build Roadmap

| Week | Phase | Focus Area | Key Deliverables | Owner | Dependencies |
|------|--------|-------------|------------------|--------|---------------|
| **1** | Phase 1 | Backend Hardening | Final tenant middleware + RBAC decorators; cross-tenant tests; ensure scoped queries. | Otto | — |
| **2** | Phase 1 | Idempotency & Observability | Redis-based idempotency cache; webhook dedupe table; `x-request-id` middleware; basic Grafana dashboards. | Otto | Week 1 |
| **3** | Phase 2 | UWC Client Integration | Typed client (`uwc_client.py`), retry/backoff; add envs (`UWC_BASE_URL`, `UWC_API_KEY`); mock-to-staging switch. | Otto | UWC staging keys |
| **4** | Phase 2 | Webhooks & HMAC Validation | Scaffold `/webhooks/uwc/*`; add signature verification placeholder; store payloads to audit log; test idempotency. | Otto | Week 3 |
| **5** | Phase 3 | RAG Substrate + Ask Otto Context | Implement vector schema (company/rep/meeting); create indexing pipeline; add context scoping and logging for Ask Otto queries. | Otto / UWC | Week 4 |
| **6** | Phase 3 | Follow-Up AI (Draft Mode) | Build `/followups/*` API; quiet-hour guard; create draft-approval workflow; connect to Slack notifications for exec summary. | Otto | Week 5 |
| **7** | Phase 4 | Personal Clone v1 | Enable upload of reels/shorts; metadata storage; queue handoff to UWC; training status tracking; attach follow-up metric. | Otto / UWC | Week 6 |
| **8** | Phase 5 | QA, Observability, Contract Testing | Contract tests Otto↔UWC; metrics tuning; rate-limit tests; staging SLO validation; produce `GO_LIVE_REPORT.md`. | Otto / UWC | All prior |

---

## 🧩 Continuous Workstreams

| Workstream | Description | Duration |
|-------------|-------------|-----------|
| **Testing Infrastructure** | Pytest suites, contract validation, staging regression runs | Continuous (Weeks 1–8) |
| **Docs & Versioning** | Update `/docs/workspace` and README after each phase | Continuous |
| **Security & Compliance** | Audit logging, rate limiting, encryption, TCPA quiet-hour enforcement | Continuous |
| **Team Coordination** | Weekly Otto×UWC sync; Slack reports + Cursor summaries | Weekly |

---

## ✅ End-of-Week 8 Success Criteria

By the end of Week 8:  
- All MVP features (Ask Otto, Follow-ups, Personal Clone) operational.  
- All Otto↔UWC integrations validated with 99%+ contract test success.  
- Latency (p95) < 300 ms across core APIs.  
- Production dashboards and alerting configured.  
- Otto + UWC jointly sign off on `GO_LIVE_REPORT.md`.

---
