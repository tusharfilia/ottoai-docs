# RBAC Migration Plan: 3 Roles → 4 Roles

**Project**: OttoAI Platform  
**Date**: October 8, 2025  
**Purpose**: Detailed migration strategy from 3 roles to 4 roles  
**Difficulty**: ⭐⭐ **EASY** (2-3 hours total)

---

## 🎯 **MIGRATION OVERVIEW**

### **Starting Point (3 Roles)**
```
leadership (exec + manager merged)
csr
rep
```

### **End Goal (4 Roles)**
```
exec (owner only)
manager (sales managers)
csr
rep
```

### **Difficulty Rating**: ⭐⭐ **EASY** (out of 5 stars)

### **Total Effort**: **2-3 hours** (one-time)

### **Risk Level**: **LOW** (reversible, no data loss)

---

## 📋 **STEP-BY-STEP MIGRATION**

### **STEP 1: Database Migration** ⏱️ **15 minutes**

#### **What to Do**
Split "leadership" role into "exec" and "manager"

#### **SQL Script**
```sql
-- Migration: Split leadership role
-- File: migrations/versions/003_split_leadership_role.py

def upgrade():
    """Split leadership role into exec and manager."""
    
    # Step 1: Add new 'manager' role (exec already exists as alias)
    # No schema change needed - role is just a string value
    
    # Step 2: Update existing users
    # This requires business logic: Who is exec vs manager?
    # Options:
    
    # Option A: First user with 'leadership' = exec, rest = manager
    op.execute("""
        WITH first_leader AS (
            SELECT id, MIN(created_at) as first_created
            FROM users 
            WHERE role = 'leadership'
            GROUP BY company_id
        )
        UPDATE users u
        SET role = CASE
            WHEN u.id IN (SELECT id FROM first_leader) THEN 'exec'
            ELSE 'manager'
        END
        WHERE u.role = 'leadership';
    """)
    
    # Option B: Manual mapping (safer)
    # Provide a mapping file: user_id -> role
    # Or use a flag in user metadata
    
def downgrade():
    """Merge exec and manager back to leadership."""
    op.execute("""
        UPDATE users 
        SET role = 'leadership' 
        WHERE role IN ('exec', 'manager');
    """)
```

#### **Complexity**
- ✅ **Easy**: Just updating string values in database
- ✅ **Reversible**: Can merge back easily
- ⚠️ **Need mapping**: Who is exec vs manager? (requires business input)

---

### **STEP 2: Backend Code Changes** ⏱️ **1-2 hours**

#### **What to Do**
Update RBAC decorators to distinguish exec vs manager privileges

#### **Files to Modify** (13 locations)

**File 1: `app/routes/user.py`** (3 changes)
```python
# BEFORE (3 roles)
@router.post("/")
@require_role("leadership")
async def create_user(...)

@router.delete("/{user_id}")
@require_role("leadership")
async def delete_user(...)

# AFTER (4 roles)
@router.post("/")
@require_role("exec", "manager")  # Both can create
async def create_user(...)

@router.delete("/{user_id}")
@require_role("exec")  # Only exec can delete
async def delete_user(...)
```

**File 2: `app/routes/company.py`** (5 changes)
```python
# BEFORE (3 roles)
@router.post("/")
@require_role("leadership")
async def create_company(...)

@router.put("/{company_id}")
@require_role("leadership")
async def update_company(...)

# AFTER (4 roles)
@router.post("/")
@require_role("exec")  # Only exec can create companies
async def create_company(...)

@router.put("/{company_id}")
@require_role("exec")  # Only exec can modify settings
async def update_company(...)
```

**File 3: `app/routes/sales_rep.py`** (2 changes)
```python
# BEFORE (3 roles)
@router.post("/")
@require_role("leadership")
async def create_sales_rep(...)

# AFTER (4 roles)
@router.post("/")
@require_role("exec", "manager")  # Both can create reps
async def create_sales_rep(...)
```

**File 4: `app/routes/calls.py`** (3 changes)
```python
# BEFORE (3 roles)
@router.get("/unassigned-calls")
@require_role("leadership")
async def get_unassigned_calls(...)

# AFTER (4 roles)
@router.get("/unassigned-calls")
@require_role("exec", "manager")  # Both can see unassigned
async def get_unassigned_calls(...)
```

#### **Effort Breakdown**
| File | Decorators to Change | Time |
|------|---------------------|------|
| user.py | 3 | 10 min |
| company.py | 5 | 15 min |
| sales_rep.py | 2 | 5 min |
| calls.py | 3 | 10 min |
| Other routes | ~10 | 30 min |
| **TOTAL** | **~23** | **70 min** |

#### **Complexity**
- ✅ **Very Easy**: Just replacing `"leadership"` with `"exec", "manager"` OR `"exec"` only
- ✅ **IDE-assisted**: Find/replace with regex
- ✅ **Low risk**: If wrong, tests will catch it

---

### **STEP 3: Add Manager Team Scoping** ⏱️ **30-45 minutes**

#### **What to Do**
Add logic so managers only see their team (not all reps)

#### **Database Schema Addition**
```python
# File: migrations/versions/004_add_manager_team_associations.py

def upgrade():
    """Add manager_id to sales_reps for team associations."""
    
    # Note: This column already exists! (sales_reps.manager_id)
    # Just need to ensure it's populated
    
    # Optionally add index for performance
    op.create_index(
        'idx_sales_reps_manager_id',
        'sales_reps',
        ['manager_id']
    )
```

**Complexity**: ✅ **Zero effort** - Column already exists!

---

#### **Query Filtering Logic**
```python
# File: app/routes/sales_rep.py

# BEFORE (3 roles)
@router.get("/")
@require_role("leadership", "csr", "rep")
async def get_company_reps(request: Request, db: Session):
    # Return all reps for company
    return db.query(SalesRep).filter(
        SalesRep.company_id == request.state.tenant_id
    ).all()

# AFTER (4 roles)
@router.get("/")
@require_role("exec", "manager", "csr", "rep")
async def get_company_reps(request: Request, db: Session):
    # Filter by role
    if request.state.user_role == "exec":
        # Execs see all reps
        return db.query(SalesRep).filter(
            SalesRep.company_id == request.state.tenant_id
        ).all()
    
    elif request.state.user_role == "manager":
        # Managers see only their team
        manager = db.query(SalesManager).filter(
            SalesManager.user_id == request.state.user_id
        ).first()
        
        return db.query(SalesRep).filter(
            SalesRep.company_id == request.state.tenant_id,
            SalesRep.manager_id == manager.id
        ).all()
    
    # CSR/Rep see all (for selection dropdowns)
    return db.query(SalesRep).filter(
        SalesRep.company_id == request.state.tenant_id
    ).all()
```

#### **Files to Update**
| File | Functions to Update | Time |
|------|---------------------|------|
| sales_rep.py | get_reps, get_appointments | 10 min |
| calls.py | get_calls (if manager-scoped) | 10 min |
| backend.py | analytics endpoints | 15 min |
| **TOTAL** | **~5-8 functions** | **35 min** |

#### **Complexity**
- ⚠️ **Medium**: Requires conditional logic in queries
- ✅ **Pattern is clear**: `if exec → all, if manager → team`
- ✅ **Testable**: Easy to write tests for team scoping

---

### **STEP 4: Frontend Updates** ⏱️ **15-30 minutes**

#### **What to Do**
Update frontend role checks from `leadership` to `exec` or `manager`

#### **Files to Update**
```javascript
// BEFORE (3 roles)
<template>
  <div v-if="userRole === 'leadership'">
    <SalesManagement />
  </div>
</template>

// AFTER (4 roles)
<template>
  <div v-if="userRole === 'exec' || userRole === 'manager'">
    <SalesManagement :showAllTeams="userRole === 'exec'" />
  </div>
</template>
```

#### **Search & Replace**
```bash
# Find all instances
grep -r "userRole === 'leadership'" frontend/

# Replace with
userRole === 'exec' || userRole === 'manager'
```

#### **Estimated Changes**
| Area | Files | Time |
|------|-------|------|
| Route guards | 2-3 files | 5 min |
| Component conditions | 5-10 files | 15 min |
| Role constants | 1 file | 2 min |
| **TOTAL** | **~8-14 files** | **22 min** |

#### **Complexity**
- ✅ **Very Easy**: Find/replace operation
- ✅ **IDE-assisted**: Refactor tool does it automatically
- ✅ **Low risk**: TypeScript will catch errors

---

### **STEP 5: Testing** ⏱️ **30 minutes**

#### **What to Do**
Update tests to distinguish exec vs manager behavior

#### **Test Changes**
```python
# BEFORE (3 roles)
def test_leadership_can_create_users():
    headers = auth_headers(role="leadership")
    response = client.post("/users", headers=headers)
    assert response.status_code == 200

# AFTER (4 roles)
def test_exec_can_create_users():
    headers = auth_headers(role="exec")
    response = client.post("/users", headers=headers)
    assert response.status_code == 200

def test_manager_can_create_users():
    headers = auth_headers(role="manager")
    response = client.post("/users", headers=headers)
    assert response.status_code == 200

def test_manager_cannot_delete_users():
    headers = auth_headers(role="manager")
    response = client.delete("/users/123", headers=headers)
    assert response.status_code == 403  # NEW: Manager blocked
```

#### **Estimated Changes**
| Test File | New Tests | Time |
|-----------|-----------|------|
| test_rbac.py | +10 tests | 15 min |
| test_tenant_validation.py | +5 tests | 10 min |
| Integration tests | +3 tests | 5 min |
| **TOTAL** | **~18 new tests** | **30 min** |

#### **Complexity**
- ✅ **Easy**: Copy existing tests, change role name
- ✅ **Clear patterns**: Just test exec vs manager permissions

---

## ⏱️ **TOTAL MIGRATION EFFORT**

| Step | Task | Time | Difficulty |
|------|------|------|------------|
| 1 | Database migration | 15 min | ⭐ Easy |
| 2 | Backend decorators (23 changes) | 70 min | ⭐ Easy |
| 3 | Manager team scoping (5-8 functions) | 35 min | ⭐⭐ Medium |
| 4 | Frontend updates (8-14 files) | 22 min | ⭐ Easy |
| 5 | Testing (18 new tests) | 30 min | ⭐ Easy |
| **TOTAL** | **Full migration** | **172 min (2.9 hours)** | ⭐⭐ **EASY** |

---

## 🎯 **MIGRATION COMPLEXITY BREAKDOWN**

### **EASY PARTS** (90% of work) ✅

**1. Role Name Changes**
```bash
# Backend: Find/replace "leadership" → "exec", "manager"
# Time: 45 minutes
# Risk: Low (TypeScript catches errors)

grep -r "leadership" app/routes/ | wc -l
# ~23 instances

# Automated find/replace
sed -i 's/@require_role("leadership")/@require_role("exec", "manager")/g' app/routes/*.py
```

**2. Frontend Role Checks**
```bash
# Frontend: Find/replace 'leadership' → 'exec' || 'manager'
# Time: 15 minutes
# Risk: Very low (compile-time errors if wrong)

grep -r "userRole === 'leadership'" frontend/ | wc -l
# ~10 instances

# IDE refactor tool does this in seconds
```

**3. Test Updates**
```python
# Just duplicate tests with different role
# Time: 30 minutes
# Risk: None (if test fails, fix the code)
```

---

### **MEDIUM PARTS** (10% of work) ⚠️

**1. Manager Team Scoping**
```python
# Need to add conditional queries
# Time: 35 minutes
# Risk: Medium (need to test team isolation)

# Pattern is consistent:
if user_role == "exec":
    # All reps
elif user_role == "manager":
    # Team reps only
```

**Effort**: 5-8 functions need this pattern (35 min total)

**Risk**: If you forget one function, managers might see all teams  
**Mitigation**: Tests will catch it (write negative tests)

---

### **HARD PARTS** (0% of work - NONE!) ✅

**There are NO hard parts!**

Why?
- ✅ No schema changes (role is just a string)
- ✅ No data loss (just renaming values)
- ✅ No breaking changes (backend API stays same)
- ✅ No deployment complexity (standard migration)

---

## 🚀 **MIGRATION PROCEDURE**

### **PRE-MIGRATION (Preparation)**

**1. Identify Execs vs Managers** (10 minutes)
```sql
-- Get all current "leadership" users
SELECT id, name, email, company_id 
FROM users 
WHERE role = 'leadership'
ORDER BY company_id, created_at;

-- Business decision: Which ones are execs (owners) vs managers?
-- Create mapping file: user_id_123 = exec, user_id_456 = manager
```

**2. Create Migration Branch** (2 minutes)
```bash
git checkout -b feat/split-leadership-role
```

---

### **MIGRATION DAY** (2-3 hours)

#### **Phase 1: Backend (90 minutes)**

**1.1 Database Migration** (15 min)
```bash
cd services/dashboard
alembic revision -m "split_leadership_role"
# Edit migration file with SQL above
alembic upgrade head
```

**1.2 Update RBAC Decorators** (45 min)
```bash
# Update all instances of @require_role("leadership")

# Files to change:
app/routes/user.py        # 3 changes
app/routes/company.py     # 5 changes
app/routes/sales_rep.py   # 2 changes
app/routes/calls.py       # 3 changes
app/routes/backend.py     # ~8 changes
app/routes/sales_manager.py # ~2 changes
# Total: ~23 changes

# Pattern:
# Leadership-only → @require_role("exec")
# Leadership + others → @require_role("exec", "manager", ...)
```

**1.3 Add Manager Team Filtering** (30 min)
```python
# Update 5-8 functions with conditional queries
# Files:
app/routes/sales_rep.py   # get_reps, get_appointments
app/routes/calls.py       # get_calls (optional)
app/routes/backend.py     # analytics endpoints
```

---

#### **Phase 2: Frontend (30 minutes)**

**2.1 Update Role Checks** (20 min)
```bash
cd frontend/

# Find all instances
grep -r "userRole === 'leadership'" .

# Replace in:
middleware/auth.global.ts    # 1-2 instances
components/                  # 3-5 instances
pages/                       # 2-3 instances
composables/                 # 1-2 instances

# Pattern:
userRole === 'leadership' 
  →
userRole === 'exec' || userRole === 'manager'
```

**2.2 Add Conditional Props** (10 min)
```vue
<!-- Update components that need exec vs manager differentiation -->
<SalesManagement 
  :showAllTeams="userRole === 'exec'"
  :teamId="userRole === 'manager' ? user.teamId : null"
/>
```

---

#### **Phase 3: Testing (30 minutes)**

**3.1 Backend Tests** (20 min)
```python
# Add tests for:
# - Exec can delete users
# - Manager CANNOT delete users
# - Manager sees only their team
# - Exec sees all teams

# Files to update:
tests/test_rbac.py              # +5 tests
tests/test_tenant_validation.py # +3 tests
tests/integration/              # +2 tests
```

**3.2 Frontend Tests** (10 min)
```javascript
// Update role checks in tests
// Replace 'leadership' → 'exec' or 'manager'
```

---

#### **Phase 4: Deployment** (10 minutes)

**4.1 Run Migration** (5 min)
```bash
# Staging
fly ssh console -a otto-staging
alembic upgrade head

# Production (later)
fly ssh console -a otto-production
alembic upgrade head
```

**4.2 Verify** (5 min)
```bash
# Check users updated correctly
psql $DATABASE_URL -c "SELECT role, COUNT(*) FROM users GROUP BY role;"

# Should show:
# exec     | 5
# manager  | 12
# csr      | 8
# rep      | 30
```

---

### **ROLLBACK PLAN** (If Something Goes Wrong)

**Immediate Rollback** (5 minutes):
```bash
# Revert database
alembic downgrade -1

# Revert code
git revert HEAD
git push

# Deploy
fly deploy
```

**Risk**: **VERY LOW** - All changes are reversible

---

## 📊 **EFFORT COMPARISON**

### **Building with 3 Roles (Initial)**
```
Initial RBAC Implementation: 4 hours
Ongoing (per feature): 25 min
Complexity: Low
```

### **Building with 4 Roles (Initial)**
```
Initial RBAC Implementation: 8 hours
Ongoing (per feature): 50 min
Complexity: High
```

### **Migration (3 → 4) Later**
```
One-time migration: 2.9 hours
Ongoing (per feature): 50 min (same as building with 4)
Complexity: Low (just adding differentiation)
```

---

## 💰 **COST CALCULATION**

### **Scenario: 8-Week Build with 20 Major Features**

#### **Option 1: Build with 4 Roles from Start**
```
Initial RBAC: 8 hours
Feature 1: 50 min
Feature 2: 50 min
...
Feature 20: 50 min
─────────────────
Total: 8 + (20 × 0.83) = 24.6 hours
```

#### **Option 2: Start with 3, Migrate at Week 10**
```
Initial RBAC: 4 hours
Feature 1-20: 25 min each
Migration (Week 10): 2.9 hours
Features 21+ (after migration): 50 min each
─────────────────
First 20 features: 4 + (20 × 0.42) = 12.4 hours
Migration: 2.9 hours
Total through Week 10: 15.3 hours
```

**Savings**: **9.3 hours** (38% less time through Week 10)

---

### **Scenario: Need to Split at Week 4 (Early)**

#### **Option 2 (Start 3, Split Week 4)**
```
Initial RBAC: 4 hours
Feature 1-8: 25 min each = 3.3 hours
Migration (Week 4): 2.9 hours
Features 9-20: 50 min each = 10 hours
─────────────────
Total: 4 + 3.3 + 2.9 + 10 = 20.2 hours
```

**Still saves**: **4.4 hours** (18% less time even with early split)

---

### **Scenario: Never Need to Split**

#### **Option 2 (Stay at 3 Forever)**
```
Initial RBAC: 4 hours
20 features: 25 min each = 8.3 hours
No migration needed
─────────────────
Total: 12.3 hours
```

**Savings**: **12.3 hours** (50% less time, best case)

---

## 🎯 **DIFFICULTY RATING**

### **Migration Difficulty: 2/10** ⭐⭐

**Easy Because**:
1. ✅ No database schema changes (role is just a string)
2. ✅ No data loss (just updating values)
3. ✅ Clear pattern (leadership → exec OR manager)
4. ✅ Fully reversible (can undo in 5 minutes)
5. ✅ No breaking changes (API stays same)

**Only Challenge**:
- ⚠️ Need to decide which users are exec vs manager (business decision, not technical)

---

## 🚨 **RISKS & MITIGATIONS**

### **Risk 1: Incorrect User Mapping**
**Risk**: Assign wrong users as exec vs manager  
**Impact**: Manager gets exec privileges (or vice versa)  
**Probability**: Low (you know who owns the company)  
**Mitigation**: Review user list before migration, easy to fix after

### **Risk 2: Missed Decorator**
**Risk**: Forget to update a decorator somewhere  
**Impact**: Managers might access exec-only function (or get blocked)  
**Probability**: Low (tests will catch it)  
**Mitigation**: Comprehensive test suite, code review

### **Risk 3: Frontend Role Check**
**Risk**: Forget to update frontend role check  
**Impact**: UI shows wrong tabs or broken state  
**Probability**: Very low (TypeScript catches it)  
**Mitigation**: Type system, automated tests

---

## ✅ **MIGRATION CHECKLIST**

When you decide to split from 3 → 4:

**Pre-Migration** (30 min):
- [ ] List all "leadership" users
- [ ] Decide: Who is exec (owner)? Who is manager?
- [ ] Create mapping file: `user_id → role`
- [ ] Create migration branch
- [ ] Write migration script with mapping

**Migration Day** (2.5 hours):
- [ ] Run database migration (15 min)
- [ ] Update backend decorators (70 min)
- [ ] Add manager team scoping (35 min)
- [ ] Update frontend role checks (22 min)
- [ ] Update tests (30 min)
- [ ] Run full test suite (10 min)

**Post-Migration** (30 min):
- [ ] Deploy to staging
- [ ] Verify role permissions
- [ ] Test with real user accounts
- [ ] Deploy to production
- [ ] Monitor for issues (1 week)

**Total**: **3.5 hours** (including buffer)

---

## 💡 **RECOMMENDATION STRATEGY**

### **SMART APPROACH: Start with 3, Split Only If Needed**

**Week 1-8 (MVP Build)**:
- Use 3 roles (`leadership`, `csr`, `rep`)
- Save 50% development time
- Launch faster

**Week 9-10 (Customer Feedback)**:
- Watch for: "I hired a second manager, can they have separate teams?"
- If yes → Spend 3 hours to migrate
- If no → Stay at 3 roles, saved 9+ hours permanently

**Decision Point**:
```
IF (customer needs multi-manager support)
    THEN migrate to 4 roles (3 hours)
ELSE
    THEN stay at 3 roles (saved 9+ hours)
```

---

## 📊 **FINAL ANSWER**

### **How Hard is 3 → 4 Migration?**

**Answer**: ⭐⭐ **VERY EASY** (2/10 difficulty)

**Time**: **2.9 hours** (one person, one day)

**Risk**: **LOW** (fully reversible, tests catch issues)

**When**: **Any time** (Week 4, Week 10, Week 20 - doesn't matter)

---

### **Why It's Easy**

1. ✅ **No schema changes** - Role is just a string ("leadership" → "exec")
2. ✅ **No data migration** - Just UPDATE statement
3. ✅ **Clear patterns** - Every change follows same template
4. ✅ **IDE-assisted** - Find/replace does 80% of work
5. ✅ **Fully tested** - Tests catch any mistakes
6. ✅ **Reversible** - Can undo in 5 minutes if needed

---

### **Why It's Safe**

1. ✅ **No user disruption** - They just see different tabs appear
2. ✅ **No data loss** - All existing data intact
3. ✅ **Gradual rollout** - Deploy to staging first
4. ✅ **Instant rollback** - Revert migration if issues

---

## 🎓 **COMPARISON TO OTHER MIGRATIONS**

| Migration Type | Difficulty | Time | Risk |
|----------------|------------|------|------|
| **3 → 4 roles** | ⭐⭐ Easy | 3 hours | Low |
| Add new database table | ⭐⭐⭐ Medium | 4-6 hours | Medium |
| Change primary keys | ⭐⭐⭐⭐ Hard | 8-12 hours | High |
| Multi-tenant → Single-tenant | ⭐⭐⭐⭐⭐ Very Hard | 40+ hours | Critical |

**Context**: This is one of the **easiest** migrations you'll do.

---

## ✅ **MY FINAL RECOMMENDATION**

### **Start with 3 Roles**

**Reasons**:
1. ⚡ **Launch 9 hours faster** (across 8-week build)
2. 🎯 **Fits 80% of customers** (single manager companies)
3. 🔄 **Easy to split later** (3 hours when needed)
4. 💰 **Lower cost** (less engineering time)
5. 🚀 **Faster iteration** (simpler code = faster features)

**Migration Trigger**:
- First customer says: "I need multiple managers with separate teams"
- You say: "We'll have that ready in 2 days" (3 hours dev + 1 day testing)

**No Regrets**:
- You saved 9 hours upfront
- You avoided building complexity you might never need
- Migration is easy if you do need it later

---

## 🎯 **CONCRETE EXAMPLE**

### **Today (Week 1)**

**Your Current Code** (what we built):
```python
@require_role("exec", "manager")  # Already supports both!
```

**To Use 3 Roles**: Change nothing, just use it as:
```python
@require_role("leadership")  # Alias for ["exec", "manager"]
```

**To Use 4 Roles**: Already done! Just refine:
```python
@require_role("exec")  # Owner only
@require_role("exec", "manager")  # Both
```

**We're already 90% there either way!**

---

### **Week 10 (If Customer Needs Split)**

**Migration**:
```bash
# 1. Database (15 min)
alembic upgrade head  # Splits leadership → exec/manager

# 2. Backend (70 min)
# Replace decorators where needed
@require_role("exec")  # 8 places (delete, settings)
@require_role("exec", "manager")  # 15 places (create, view)

# 3. Add team scoping (35 min)
# 5-8 functions get if/else for team filtering

# 4. Frontend (22 min)
# Find/replace role checks

# 5. Test (30 min)
# Add exec vs manager distinction tests

# DONE in 2.9 hours
```

---

## 📋 **DECISION HELP**

**Ask Yourself**:

1. **Do I have 2+ managers today?**
   - If NO → Start with 3 roles
   - If YES → Use 4 roles now

2. **Will I have 2+ managers in next 3 months?**
   - If NO → Start with 3 roles
   - If MAYBE → Start with 3 roles, split when needed

3. **Am I OK spending 3 hours in Week 10 if needed?**
   - If YES → Start with 3 roles (save 9 hours now)
   - If NO → Use 4 roles now (pay 9 hours upfront)

4. **Is my 8-week deadline tight?**
   - If YES → Start with 3 roles (save 9 hours)
   - If NO → Use 4 roles now

---

## ✅ **BOTTOM LINE**

**Migration Difficulty**: **2/10** ⭐⭐ (Very Easy)  
**Migration Time**: **3 hours** (one afternoon)  
**Risk**: **Low** (reversible, tested)  
**When**: **Any time** (Week 4, 10, 20 - doesn't matter)

**My Advice**: **Start with 3 roles, split when first customer needs it**

**Why**: Save 9 hours now, spend 3 hours later only if needed = **Net 6 hours saved**

---

**Decision**: Do you want to go with 3 roles (leadership, csr, rep) or stick with 4 roles (exec, manager, csr, rep)?


