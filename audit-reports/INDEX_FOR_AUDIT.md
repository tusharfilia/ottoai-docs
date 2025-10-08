# INDEX FOR FULL CONTEXTUAL AUDIT

## Include these directories:
- ../ottoai-backend
- ../ottoai-frontend
- ../ottoai-mobile
- ../ottoai-docs/api-contracts
- ../ottoai-docs/architecture
- ../ottoai-docs/audit-reports
- ../ottoai-docs/ci-cd
- ../ottoai-docs/compliance
- ../ottoai-docs/database
- ../ottoai-docs/development
- ../ottoai-docs/environments
- ../ottoai-docs/features
- ../ottoai-docs/shared-types

## Include these key files for full context:
- ../ottoai-docs/development/CONTEXT/PROJECT_CONTEXT.md
- ../ottoai-docs/development/CONTEXT/SESSION_SUMMARY.md
- ../ottoai-docs/development/CONTEXT/QUICK_START.md
- ../ottoai-docs/development/CONTEXT/README.md

These files contain:
- Progress history
- Technical context
- Build assumptions
- Key implementation decisions
- Current architecture snapshots

## Purpose of Audit
The goal is to analyze *all* code and contextual documents to produce a complete picture of:
1. What’s already built and working
2. What’s incomplete, deprecated, or redundant
3. What foundational elements exist (multi-tenancy, idempotency, RBAC, observability, etc.)
4. What integrations and dependencies exist (UWC, CallRail, Slack, Twilio, etc.)
5. Where to safely begin the next phase of backend development
