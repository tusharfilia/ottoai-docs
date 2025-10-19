# Otto Admin Role — Platform Administration

**Project**: OttoAI Platform  
**Date**: October 8, 2025  
**Purpose**: Define platform-level admin role for Otto employees  
**Critical**: This role is **separate** from customer roles

---

## 🎯 **THE COMPLETE ROLE SYSTEM**

### **Two Role Categories**

**CUSTOMER ROLES** (Tenant-Scoped):
1. `leadership` - Customer owners and managers
2. `csr` - Customer receptionists
3. `rep` - Customer sales reps

**PLATFORM ROLES** (Otto Internal):
4. `otto_admin` - Otto employees (Tushar, Otto team)

---

## 🏢 **OTTO ADMIN ROLE**

### **Who They Are**
- **Tushar** - Otto founder/CEO
- **Otto Engineering Team** - Platform developers
- **Otto Support Team** - Customer success, support
- **Otto Business Team** - Analytics, sales, marketing

### **Their Primary Goals**
1. Monitor platform health across ALL companies
2. View customer usage metrics (adoption, engagement)
3. Troubleshoot customer issues
4. Manage platform configuration
5. Onboard new customers
6. Track business KPIs (MRR, churn, growth)

---

## 🔐 **WHAT OTTO ADMIN CAN SEE**

### **Cross-Tenant Visibility** ⚠️ **POWERFUL**

**Can Access**:
- ✅ **All companies** (list of every customer)
- ✅ **All users** across all companies
- ✅ **Platform-wide metrics**:
  - Total companies
  - Total users (by role)
  - Total calls processed
  - Total AI requests (ASR, RAG, training)
  - Platform usage trends
  - Revenue metrics (MRR, ARR)
  - Churn rate
- ✅ **Company-specific drill-down**:
  - Select any company → see their dashboard
  - View as if you're their executive
  - Troubleshoot their issues
  - Check their integration health
- ✅ **System health**:
  - Database performance
  - Redis health
  - Celery worker status
  - UWC integration health
  - Error rates, latency (p95)
  - WebSocket connections

**Cannot Access** (Privacy):
- ⚠️ **Call transcripts** (customer private data - only in support mode)
- ⚠️ **Customer recordings** (unless customer grants permission)
- ⚠️ **PII** (unless necessary for support)

---

## 🎨 **OTTO ADMIN DASHBOARD (New Product)**

### **Product Name**: **Otto Internal Admin Portal**

### **Platform**: Web app (separate from customer apps)

### **URL**: `https://admin.otto.ai` (Otto employees only)

---

### **Dashboard Sections**

#### **1. Platform Overview** (Home Page)

**KPI Cards**:
```
┌─────────────────┬─────────────────┬─────────────────┐
│ Total Companies │   Total Users   │  Total Calls    │
│      142        │      1,847      │    45,293       │
│   ↑ 12 this mo  │   ↑ 234 this mo │  ↑ 5,234 this mo│
└─────────────────┴─────────────────┴─────────────────┘

┌─────────────────┬─────────────────┬─────────────────┐
│   MRR ($)       │   Churn Rate    │ Active Companies│
│   $248,500      │      2.1%       │      135        │
│   ↑ 18% MoM     │   ↓ 0.5% MoM    │   ↑ 8 this mo   │
└─────────────────┴─────────────────┴─────────────────┘
```

**Company Health Table**:
```
Company Name       | Users | Calls (30d) | Last Active | Health | MRR
─────────────────────────────────────────────────────────────────
ABC Roofing        | 12    | 1,234       | 2 min ago   | 🟢     | $2,500
XYZ HVAC           | 8     | 892         | 5 min ago   | 🟢     | $1,800
Solar Solutions    | 15    | 234         | 2 hours ago | 🟡     | $3,200
Inactive Co.       | 5     | 0           | 3 days ago  | 🔴     | $0 (churned)
```

**Click any company** → Drill into company-specific view

---

#### **2. Companies Management**

**Features**:
- ✅ List all companies
- ✅ Search/filter companies
- ✅ View company details:
  - Users, reps, managers, CSRs
  - Call volume, win rate
  - Integration status (Twilio, CallRail, etc.)
  - Subscription plan, billing status
  - Last login, last activity
- ✅ **Impersonate company** (view as their exec)
- ✅ Create new company (onboarding)
- ✅ Suspend/delete company (churn)
- ✅ Reset company data (for testing)

**Actions**:
```
[View Dashboard] - Open company's exec view
[Edit Settings] - Modify company config
[View Users] - See all company users
[Impersonate] - Login as company exec (troubleshooting)
[Suspend] - Disable company access
[Delete] - Remove company (irreversible)
```

---

#### **3. Users Management**

**Features**:
- ✅ List all users (across all companies)
- ✅ Filter by company, role, status
- ✅ Search by email, name
- ✅ View user details:
  - Company, role, last login
  - Usage stats (calls recorded, Otto queries)
  - Permissions, Clerk ID
- ✅ Create user (for any company)
- ✅ Update user (role, email, status)
- ✅ Delete user
- ✅ Reset password
- ✅ Impersonate user (troubleshooting)

---

#### **4. Platform Analytics**

**Otto Business Metrics**:
- ✅ **Revenue**:
  - MRR (Monthly Recurring Revenue)
  - ARR (Annual Recurring Revenue)
  - ARPU (Average Revenue Per User)
  - Revenue by company, by plan
- ✅ **Growth**:
  - New companies this month
  - User growth rate
  - Call volume growth
  - Feature adoption (% using Ask Otto, Feed, etc.)
- ✅ **Engagement**:
  - DAU (Daily Active Users) by role
  - MAU (Monthly Active Users)
  - Calls per company per day
  - Otto AI usage (ASR, RAG, training requests)
- ✅ **Churn**:
  - Churn rate %
  - At-risk companies (low usage)
  - Cancelled companies
  - Reasons for churn

**UWC Integration Metrics**:
- ✅ Total ASR minutes used (all companies)
- ✅ Total RAG queries (all companies)
- ✅ Total training jobs
- ✅ UWC API latency (p50, p95, p99)
- ✅ UWC error rate
- ✅ Cost tracking (ASR cost, RAG cost)

---

#### **5. System Health**

**Infrastructure Monitoring**:
- ✅ API health (uptime, latency)
- ✅ Database health (connections, query time)
- ✅ Redis health (memory, connections)
- ✅ Celery health (worker status, queue length)
- ✅ WebSocket health (active connections, message rate)
- ✅ UWC integration health (API status, error rate)

**Error Monitoring**:
- ✅ Error rate by endpoint
- ✅ Failed webhooks (Twilio, CallRail, UWC)
- ✅ Failed jobs (Celery)
- ✅ Rate limit hits (429 responses)
- ✅ Authentication failures

---

#### **6. Customer Support Tools**

**Troubleshooting**:
- ✅ **Impersonate Company**: View as their exec (see what they see)
- ✅ **View Logs**: Search logs for specific company/user
- ✅ **Replay Requests**: See exact API calls and responses
- ✅ **Check Integrations**: Test Twilio, CallRail connections
- ✅ **Reset Data**: Clear test data for demos

**Support Actions**:
- ✅ Manually trigger jobs (ASR, analysis)
- ✅ Resend webhooks (if failed)
- ✅ Clear cache (Redis)
- ✅ Reset rate limits (unblock customer)

---

## 🔐 **SECURITY & ISOLATION**

### **Critical Security Rules**

**Otto Admin Isolation**:
1. ✅ **Otto admins are NOT part of any customer company**
2. ✅ **Otto admins have their own separate Clerk organization** ("Otto Internal")
3. ✅ **Otto admins cannot be created by customers**
4. ✅ **All Otto admin actions are logged** (audit trail)

**Access Control**:
- ✅ Otto admins can **view** any company's data (for support)
- ⚠️ Otto admins should **NOT modify** customer data (read-only preferred)
- ⚠️ Exception: Support actions (reset, resend, etc.) are logged

**Audit Logging**:
```json
{
  "timestamp": "2025-10-08T15:30:00Z",
  "action": "impersonate_company",
  "otto_admin_id": "tushar@otto.ai",
  "target_company_id": "company_123",
  "reason": "Customer support ticket #456",
  "ip_address": "192.168.1.100"
}
```

---

## 🏗️ **IMPLEMENTATION ARCHITECTURE**

### **Database Schema**

**Option A: Separate Admin Organization** (Recommended)
```sql
-- Otto admins are in special company
companies table:
  id: "otto_internal_org_id"
  name: "Otto Internal"
  is_platform_admin: true

users table:
  id: "tushar_user_id"
  company_id: "otto_internal_org_id"
  role: "otto_admin"
  email: "tushar@otto.ai"
```

**Option B: Global Admin Flag**
```sql
users table:
  id: "tushar_user_id"
  company_id: NULL  -- No company association
  role: "otto_admin"
  is_platform_admin: true
```

**Recommendation**: **Option A** (cleaner, follows multi-tenant pattern)

---

### **RBAC Implementation**

#### **Updated Role System** (4 roles total)

**Customer Roles** (tenant-scoped):
1. `leadership` - Customer owners/managers
2. `csr` - Customer receptionists
3. `rep` - Customer sales reps

**Platform Role** (global):
4. `otto_admin` - Otto employees

---

#### **Middleware Logic**

```python
# app/middleware/tenant.py

async def _extract_tenant_context(self, request: Request):
    # Extract from JWT
    clerk_role = decoded_token.get("org_role")
    org_id = decoded_token.get("org_id")
    
    # Check if Otto admin
    if org_id == "otto_internal_org_id":
        # Otto admin - no tenant scoping
        return {
            "tenant_id": None,  # Can access all tenants
            "user_id": user_id,
            "user_role": "otto_admin",
            "is_platform_admin": True
        }
    
    # Regular customer roles
    role_mapping = {
        "admin": "leadership",
        "exec": "leadership",
        "manager": "leadership",
        "csr": "csr",
        "rep": "rep"
    }
    
    return {
        "tenant_id": org_id,
        "user_id": user_id,
        "user_role": role_mapping.get(clerk_role, "rep"),
        "is_platform_admin": False
    }
```

---

#### **Decorator Updates**

```python
# app/middleware/rbac.py

ROLE_OTTO_ADMIN = "otto_admin"  # Platform admin
ROLE_LEADERSHIP = "leadership"  # Customer owners/managers
ROLE_CSR = "csr"                # Customer CSRs
ROLE_REP = "rep"                # Customer reps

VALID_ROLES = {ROLE_OTTO_ADMIN, ROLE_LEADERSHIP, ROLE_CSR, ROLE_REP}

def require_otto_admin():
    """Decorator for Otto admin-only endpoints."""
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            request = get_request_from_args(args, kwargs)
            
            if not request.state.is_platform_admin:
                raise HTTPException(
                    status_code=403,
                    detail="Otto platform admin privileges required"
                )
            
            return await func(*args, **kwargs)
        return wrapper
    return decorator
```

---

#### **Admin Endpoints**

```python
# app/routes/admin.py (NEW FILE)

from fastapi import APIRouter, Request
from app.middleware.rbac import require_otto_admin
from app.database import SessionLocal
from app.models import company, user, call

router = APIRouter(prefix="/admin", tags=["otto-admin"])


@router.get("/companies")
@require_otto_admin()
async def list_all_companies(request: Request):
    """
    Otto Admin: List all companies on the platform.
    
    Returns:
    [
        {
            "id": "company_123",
            "name": "ABC Roofing",
            "users_count": 12,
            "calls_count_30d": 1234,
            "last_active": "2025-10-08T15:30:00Z",
            "mrr": 2500,
            "plan": "pro",
            "health": "healthy"
        },
        ...
    ]
    """
    db = SessionLocal()
    try:
        companies = db.query(company.Company).all()
        
        return [
            {
                "id": c.id,
                "name": c.name,
                "created_at": c.created_at,
                "users_count": get_user_count(c.id, db),
                "calls_count_30d": get_recent_calls_count(c.id, db),
                # Add more metrics...
            }
            for c in companies
        ]
    finally:
        db.close()


@router.get("/companies/{company_id}")
@require_otto_admin()
async def get_company_details(request: Request, company_id: str):
    """
    Otto Admin: Get detailed company information.
    
    Includes:
    - Company info
    - All users
    - Integration status
    - Usage metrics
    - Billing info
    """
    db = SessionLocal()
    try:
        company_record = db.query(company.Company).filter_by(id=company_id).first()
        if not company_record:
            raise HTTPException(status_code=404, detail="Company not found")
        
        return {
            "company": company_record,
            "users": db.query(user.User).filter_by(company_id=company_id).all(),
            "stats": get_company_stats(company_id, db),
            "integrations": get_integration_status(company_id, db),
            "billing": get_billing_info(company_id)
        }
    finally:
        db.close()


@router.post("/companies/{company_id}/impersonate")
@require_otto_admin()
async def impersonate_company(request: Request, company_id: str):
    """
    Otto Admin: Generate a temporary JWT to view as company exec.
    
    Use case: Troubleshooting customer issues.
    
    Returns:
    {
        "impersonation_token": "eyJ...",
        "expires_in": 3600,
        "company_id": "company_123",
        "view_as": "leadership"
    }
    
    Audit: Logs all impersonation actions
    """
    # Generate temporary JWT with company context
    # Log impersonation in audit trail
    ...


@router.get("/platform/metrics")
@require_otto_admin()
async def get_platform_metrics(request: Request):
    """
    Otto Admin: Platform-wide metrics.
    
    Returns:
    {
        "companies": {
            "total": 142,
            "active_30d": 135,
            "new_this_month": 8,
            "churned_this_month": 3
        },
        "users": {
            "total": 1847,
            "by_role": {
                "leadership": 154,
                "csr": 289,
                "rep": 1404
            }
        },
        "usage": {
            "calls_30d": 45293,
            "asr_minutes_30d": 12567,
            "rag_queries_30d": 8932,
            "training_jobs_30d": 23
        },
        "health": {
            "api_uptime": 99.97,
            "avg_latency_ms": 234,
            "error_rate": 0.12
        }
    }
    """
    ...


@router.get("/platform/health")
@require_otto_admin()
async def get_system_health(request: Request):
    """
    Otto Admin: System health check.
    
    Returns:
    {
        "database": {"status": "healthy", "connections": 12, "latency_ms": 5},
        "redis": {"status": "healthy", "memory_mb": 234, "connections": 45},
        "celery": {"status": "healthy", "workers": 3, "queue_length": 12},
        "uwc": {"status": "healthy", "latency_ms": 456, "error_rate": 0.02}
    }
    """
    ...


@router.post("/companies/{company_id}/reset-data")
@require_otto_admin()
async def reset_company_data(request: Request, company_id: str):
    """
    Otto Admin: Reset company data for demos/testing.
    
    WARNING: Deletes all calls, leads, recordings for company.
    Audit: Requires reason field, logs action.
    """
    payload = await request.json()
    reason = payload.get("reason")  # Required
    
    # Log action
    logger.warning(
        f"Otto admin {request.state.user_id} resetting data for company {company_id}. "
        f"Reason: {reason}"
    )
    
    # Delete data
    # ...
    
    return {"status": "reset_complete", "company_id": company_id}
```

---

## 🎨 **OTTO ADMIN UI (New Frontend)**

### **Product**: Otto Internal Admin Portal

### **Tech Stack**: Nuxt 3 (same as Executive Web, but separate app)

### **URL**: `https://admin.otto.ai`

### **Authentication**: Clerk (but Otto Internal organization only)

---

### **UI Pages**

**1. Dashboard** (`/admin/dashboard`)
- Platform KPIs
- Company health table
- Recent activity feed
- Alerts (errors, churn risks)

**2. Companies** (`/admin/companies`)
- Searchable company list
- Filters (active, churned, plan, health)
- Click company → company detail page

**3. Company Detail** (`/admin/companies/{id}`)
- Company info
- Users list
- Integration status
- Usage charts
- Actions: Impersonate, Edit, Suspend, Delete

**4. Users** (`/admin/users`)
- All users across all companies
- Search by email, name, role
- Filter by company, role, status
- Actions: Edit, Delete, Reset Password, Impersonate

**5. Analytics** (`/admin/analytics`)
- Revenue charts (MRR, ARR)
- User growth
- Feature adoption
- Call volume trends
- Churn analysis

**6. System Health** (`/admin/health`)
- Infrastructure metrics
- Error logs
- Performance monitoring
- UWC integration health

**7. Support** (`/admin/support`)
- Impersonation tool
- Data reset tool
- Webhook replay tool
- Log search

---

## 🔐 **SECURITY IMPLEMENTATION**

### **Principle: Zero Trust + Full Audit**

**1. Otto Admin Verification**
```python
# Check 1: User is in Otto Internal organization
if user.company_id != "otto_internal_org_id":
    raise HTTPException(403, "Not an Otto admin")

# Check 2: User has otto_admin role
if user.role != "otto_admin":
    raise HTTPException(403, "Not an Otto admin")

# Check 3: Email domain is @otto.ai (optional additional check)
if not user.email.endswith("@otto.ai"):
    raise HTTPException(403, "Invalid admin email domain")
```

**2. All Actions Logged**
```python
# Every Otto admin action is logged
audit_log.create({
    "admin_id": request.state.user_id,
    "admin_email": get_user_email(request.state.user_id),
    "action": "view_company_data",
    "target_company_id": company_id,
    "timestamp": datetime.utcnow(),
    "ip_address": request.client.host,
    "user_agent": request.headers.get("user-agent")
})
```

**3. Sensitive Actions Require Reason**
```python
@router.delete("/companies/{company_id}")
@require_otto_admin()
async def delete_company(request: Request, company_id: str):
    payload = await request.json()
    reason = payload.get("reason")
    
    if not reason or len(reason) < 10:
        raise HTTPException(
            400,
            "Deletion requires detailed reason (min 10 characters)"
        )
    
    # Log with reason
    audit_log.create({
        "action": "delete_company",
        "reason": reason,
        ...
    })
```

---

## 📊 **TENANT SCOPING LOGIC**

### **Regular Users (Customer Roles)**

```python
# TenantScopedSession filters by company_id
db.query(Call).all()  
# Returns: Only calls for user's company

# Ask Otto queries scoped to tenant
uwc_client.query_rag(query, company_id=user.company_id)
# Returns: Only data for user's company
```

---

### **Otto Admins (Platform Role)**

```python
# Otto admins bypass tenant scoping
if request.state.is_platform_admin:
    # Use unscoped session
    db = SessionLocal()  # No tenant filter
    
    # Can query across companies
    db.query(Call).all()  # Returns: ALL calls, all companies
    
    # Ask Otto can query specific company
    company_id = request.query_params.get("company_id")
    uwc_client.query_rag(query, company_id=company_id)
```

---

## 🚨 **CRITICAL DESIGN DECISIONS**

### **Decision 1: Separate Clerk Organization**

**Otto Admins** → Their own Clerk organization (`otto_internal_org_id`)  
**Customers** → Each company has own Clerk organization

**Why**:
- ✅ Clear separation (admins ≠ customers)
- ✅ Cannot accidentally give customer admin access
- ✅ Can manage Otto team separately
- ✅ Follows multi-tenant security model

---

### **Decision 2: Read-Only by Default**

**Otto Admins CAN**:
- ✅ View all data (troubleshooting)
- ✅ View metrics (business intelligence)
- ✅ Impersonate (support)

**Otto Admins SHOULD NOT** (without reason):
- ⚠️ Modify customer data (only with reason + audit log)
- ⚠️ Delete customer data (requires confirmation + reason)
- ⚠️ Change customer settings (only for support)

**Why**: Prevents accidental damage, creates audit trail

---

### **Decision 3: Full Audit Logging**

**Every Otto Admin Action is Logged**:
```sql
CREATE TABLE otto_admin_audit_log (
    id UUID PRIMARY KEY,
    admin_user_id UUID NOT NULL,
    admin_email VARCHAR NOT NULL,
    action VARCHAR NOT NULL,
    target_company_id UUID,
    target_user_id UUID,
    reason TEXT,
    ip_address VARCHAR,
    user_agent TEXT,
    request_id UUID,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_audit_admin ON otto_admin_audit_log(admin_user_id, created_at);
CREATE INDEX idx_audit_company ON otto_admin_audit_log(target_company_id, created_at);
```

**Why**: Compliance, security, accountability

---

## 📋 **IMPLEMENTATION CHECKLIST**

### **Backend (3-4 hours)**

- [ ] Create `app/routes/admin.py` - Otto admin endpoints
- [ ] Update `app/middleware/tenant.py` - Detect Otto admin org
- [ ] Update `app/middleware/rbac.py` - Add `otto_admin` role
- [ ] Create `app/models/otto_admin_audit_log.py` - Audit logging
- [ ] Add `@require_otto_admin()` decorator
- [ ] Implement company listing endpoint
- [ ] Implement company detail endpoint
- [ ] Implement impersonation endpoint
- [ ] Implement platform metrics endpoint
- [ ] Implement system health endpoint
- [ ] Register admin router in `main.py`

### **Frontend (4-5 hours)**

- [ ] Create new Nuxt app: `ottoai-admin` (or pages in existing)
- [ ] Dashboard page (platform KPIs)
- [ ] Companies list page
- [ ] Company detail page
- [ ] Users management page
- [ ] Analytics page
- [ ] System health page
- [ ] Support tools page

### **Database (30 min)**

- [ ] Create migration for `otto_admin_audit_log` table
- [ ] Create Otto Internal company record
- [ ] Create initial Otto admin users (Tushar, team)

### **Testing (1 hour)**

- [ ] Test Otto admin can access all companies
- [ ] Test customers CANNOT access admin endpoints
- [ ] Test impersonation works
- [ ] Test audit logging
- [ ] Test tenant bypass logic

---

## 🎯 **REVISED ROLE SYSTEM**

### **Final 4 Roles**

| Role | Scope | Who | Product |
|------|-------|-----|---------|
| `otto_admin` | **Platform-wide** | Otto employees | Otto Admin Portal |
| `leadership` | **Company-wide** | Customer owners/managers | Executive Web/Mobile |
| `csr` | **Company-wide** (calls/leads) | Customer CSRs | Receptionist Web |
| `rep` | **Own data only** | Customer sales reps | Sales Rep Mobile |

---

### **Access Matrix**

| Data | otto_admin | leadership | csr | rep |
|------|------------|------------|-----|-----|
| Own company data | ✅ All | ✅ Own | ✅ Own | ✅ Own |
| **Other companies** | ✅ All | ❌ No | ❌ No | ❌ No |
| Platform metrics | ✅ Yes | ❌ No | ❌ No | ❌ No |
| System health | ✅ Yes | ❌ No | ❌ No | ❌ No |
| User management | ✅ All | ✅ Own | ❌ No | ❌ No |
| Delete data | ✅ All (with reason) | ✅ Own | ❌ No | ❌ No |

---

## 🚀 **IMPLEMENTATION PRIORITY**

### **Phase 1 (This Week)**: Customer Roles Only
- ✅ Implement 3 customer roles (leadership, csr, rep)
- ✅ Complete Phase 1 deliverables
- ⏳ **Skip Otto admin for now** (not blocking customers)

### **Phase 2 (Week 3-4)**: Add Otto Admin
- Build Otto admin endpoints
- Build Otto admin portal
- Implement audit logging
- **Effort**: 3-4 hours backend + 4-5 hours frontend = **8-9 hours total**

**Why Later**: 
- Not blocking customer launch
- Can manage via database directly for now
- Focus on customer-facing features first

---

## 📝 **RECOMMENDATION**

### **Immediate (Today)**

1. ✅ **Keep 3 customer roles** (leadership, csr, rep) - Already done
2. ✅ **Document Otto admin** - This document
3. ⏳ **Implement Otto admin** - Week 3-4 (not urgent)

### **Week 3-4 (After Customer MVP)**

1. Build Otto admin endpoints (3-4 hours)
2. Build Otto admin portal (4-5 hours)
3. Add audit logging (1 hour)
4. Test thoroughly (1 hour)

**Total**: **9-11 hours** (one week of work)

---

## ✅ **DECISION SUMMARY**

**Customer Roles**: **3 roles** (leadership, csr, rep) ✅  
**Platform Role**: **1 role** (otto_admin) - to be added Week 3-4  
**Total System**: **4 roles** (but only 3 for customers)

**Current Status**:
- ✅ Customer roles implemented
- ⏳ Otto admin documented, not yet implemented
- ✅ Migration path clear

**Next Steps**:
1. Finish Phase 1 (customer roles)
2. Launch MVP
3. Add Otto admin Week 3-4

---

**Does this make sense? Should we add Otto admin now or wait until Week 3-4?**


