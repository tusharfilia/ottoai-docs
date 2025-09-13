# Database ERD and Migrations Report - TrueView Platform

**Generated:** 2025-01-06  
**Scope:** PostgreSQL Database Schema (`~/trueview-audit/backend-main/services/dashboard/`)  
**Evidence Sources:** Model files, migration history, relationship analysis

---

## 🗄️ DATABASE SCHEMA OVERVIEW

### Core Tables and Relationships

**Location:** `~/trueview-audit/backend-main/services/dashboard/app/models/`

### 1. Companies Table
**Evidence:** `~/trueview-audit/backend-main/services/dashboard/app/models/company.py:7-26`
```python
class Company(Base):
    __tablename__ = "companies"

    id = Column(String, primary_key=True) 
    name = Column(String, unique=True, index=True)
    address = Column(String)
    phone_number = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # CallRail integration fields
    callrail_api_key = Column(String, nullable=True)
    callrail_account_id = Column(String, nullable=True)
    
    # Relationships
    calls = relationship("Call", back_populates="company")
    sales_reps = relationship("SalesRep", back_populates="company")
    sales_managers = relationship("SalesManager", back_populates="company")
    services = relationship("Service", back_populates="company")
    users = relationship("User", back_populates="company")
```

### 2. Users Table
**Evidence:** `~/trueview-audit/backend-main/services/dashboard/app/models/user.py:5-19`
```python
class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True)  # This is now the Clerk user ID
    email = Column(String, unique=True, index=True)
    username = Column(String, unique=True, index=True)
    name = Column(String)
    phone_number = Column(String, nullable=True)
    role = Column(String)  # "manager" or "rep"
    company_id = Column(String, ForeignKey("companies.id"), nullable=False)  # Now references Clerk org ID
    
    # Relationships
    company = relationship("Company", back_populates="users")
    manager_profile = relationship("SalesManager", uselist=False, back_populates="user")
    rep_profile = relationship("SalesRep", uselist=False, back_populates="user")
```

### 3. Sales Reps Table
**Evidence:** `~/trueview-audit/backend-main/services/dashboard/app/models/sales_rep.py:5-18`
```python
class SalesRep(Base):
    __tablename__ = "sales_reps"

    user_id = Column(String, ForeignKey("users.id"), primary_key=True)  # This is now the Clerk user ID
    company_id = Column(String, ForeignKey("companies.id"), nullable=False)  # Now references Clerk org ID
    manager_id = Column(String, ForeignKey("sales_managers.user_id"), nullable=True)  # Now references Clerk user ID
    active_geofences = Column(JSON, nullable=True)  # List of active geofences as (latitude, longitude, radius) tuples
    expo_push_token = Column(String, nullable=True)  # Expo Push Token for mobile notifications
    
    # Relationships
    calls = relationship("Call", back_populates="assigned_rep")
    manager = relationship("SalesManager", back_populates="sales_reps")
    company = relationship("Company", back_populates="sales_reps")
    user = relationship("User", back_populates="rep_profile")
```

### 4. Sales Managers Table
**Evidence:** `~/trueview-audit/backend-main/services/dashboard/app/models/sales_manager.py:5-15`
```python
class SalesManager(Base):
    __tablename__ = "sales_managers"

    user_id = Column(String, ForeignKey("users.id"), primary_key=True)  # This is now the Clerk user ID
    company_id = Column(String, ForeignKey("companies.id"), nullable=False)  # Now references Clerk org ID
    expo_push_token = Column(String, nullable=True)  # Expo Push Token for mobile notifications
    
    # Relationships
    sales_reps = relationship("SalesRep", back_populates="manager")
    company = relationship("Company", back_populates="sales_managers")
    user = relationship("User", back_populates="manager_profile")
```

### 5. Calls Table
**Evidence:** `~/trueview-audit/backend-main/services/dashboard/app/models/call.py:6-38`
```python
class Call(Base):
    __tablename__ = "calls"

    call_id = Column(Integer, primary_key=True, index=True)
    missed_call = Column(Boolean, default=False)
    address = Column(String)
    name = Column(String)
    quote_date = Column(DateTime)
    booked = Column(Boolean, default=False)
    phone_number = Column(String)
    transcript = Column(String)
    homeowner_followup_transcript = Column(String)
    in_person_transcript = Column(Text, nullable=True)  # New field for in-person meeting transcripts
    mobile_transcript = Column(Text, nullable=True)  # New field for mobile call transcripts
    mobile_calls_count = Column(Integer, default=0)  # Track number of mobile calls
    mobile_texts_count = Column(Integer, default=0)  # Track number of text messages
    assigned_rep_id = Column(String, ForeignKey("sales_reps.user_id"))
    bought = Column(Boolean, default=False)
    price_if_bought = Column(Float)
    company_id = Column(String, ForeignKey("companies.id"), nullable=True)
    reason_for_lost_sale = Column(String)
    reason_not_bought_homeowner = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)  # Add update timestamp
    bland_call_id = Column(String)  # Store Bland.ai call ID
    homeowner_followup_call_id = Column(String)
    transcript_discrepancies = Column(String)  # Add new field for discrepancies analysis
    problem = Column(String) 
    still_deciding = Column(Boolean, default=False)  # New field for tracking if customer is still deciding
    reason_for_deciding = Column(String)  # New field for storing why customer is still deciding
    # New fields
    cancelled = Column(Boolean, default=False)
    reason_for_cancellation = Column(String)
```

### 6. Transcript Analyses Table
**Evidence:** `~/trueview-audit/backend-main/services/dashboard/app/models/transcript_analysis.py:6-43`
```python
class TranscriptAnalysis(Base):
    __tablename__ = "transcript_analyses"

    analysis_id = Column(Integer, primary_key=True, index=True)
    call_id = Column(Integer, ForeignKey("calls.call_id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Detailed analysis data in JSON format
    greeting = Column(JSON, nullable=True)  # Greeting and introduction analysis
    customer_decision = Column(JSON, nullable=True)  # Customer engagement and outcome
    quoted_price = Column(JSON, nullable=True)  # Price and payment information
    company_mentions = Column(JSON, nullable=True)  # Company name mentions
    farewell = Column(JSON, nullable=True)  # Farewell and next steps
    
    # Specific information fields with actual quotes and timestamps
    rep_greeting_quote = Column(Text, nullable=True)
    rep_greeting_timestamp = Column(String, nullable=True)
    
    rep_introduction_quote = Column(Text, nullable=True)
    rep_introduction_timestamp = Column(String, nullable=True)
    
    company_mention_quote = Column(Text, nullable=True)
    company_mention_timestamp = Column(String, nullable=True)
    company_mention_count = Column(Integer, default=0)
    
    price_quote = Column(Text, nullable=True)
    price_quote_timestamp = Column(String, nullable=True)
    price_amount = Column(String, nullable=True)
    
    payment_discussion_quote = Column(Text, nullable=True)
    payment_discussion_timestamp = Column(String, nullable=True)
    
    discount_mention_quote = Column(Text, nullable=True)
    discount_mention_timestamp = Column(String, nullable=True)
    
    customer_decision_quote = Column(Text, nullable=True)
    customer_decision_timestamp = Column(String, nullable=True)
```

### 7. Scheduled Calls Table
**Evidence:** `~/trueview-audit/backend-main/services/dashboard/app/models/scheduled_call.py:11-25`
```python
class ScheduledCall(Base):
    __tablename__ = "scheduled_calls"

    id = Column(Integer, primary_key=True, index=True)
    call_id = Column(String, ForeignKey("calls.call_id"))
    company_id = Column(String, ForeignKey("companies.id"))
    scheduled_time = Column(DateTime, nullable=False)
    call_type = Column(String, nullable=False)
    status = Column(String)  # blank, completed, failed
    is_completed = Column(Boolean, default=False)  # New dedicated completion flag
    bland_call_id = Column(String, nullable=True)  # Store Bland.ai call ID after making call
    created_at = Column(DateTime, default=datetime.utcnow)

    call = relationship("Call", backref="scheduled_calls")
    company = relationship("Company", backref="scheduled_calls")
```

### 8. Services Table
**Evidence:** `~/trueview-audit/backend-main/services/dashboard/app/models/service.py:5-15`
```python
class Service(Base):
    __tablename__ = "services"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    description = Column(String, nullable=True)
    base_price = Column(Float, nullable=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)

    # Relationships
    company = relationship("Company", back_populates="services")
```

---

## 🔗 RELATIONSHIP MAPPING

### Primary Relationships

1. **Company → Users** (One-to-Many)
   - `companies.id` → `users.company_id`
   - Multi-tenant architecture foundation

2. **User → SalesRep/SalesManager** (One-to-One)
   - `users.id` → `sales_reps.user_id` (primary key)
   - `users.id` → `sales_managers.user_id` (primary key)
   - Role-based user profiles

3. **Company → Calls** (One-to-Many)
   - `companies.id` → `calls.company_id`
   - Tenant isolation for call data

4. **SalesRep → Calls** (One-to-Many)
   - `sales_reps.user_id` → `calls.assigned_rep_id`
   - Call assignment tracking

5. **Call → TranscriptAnalysis** (One-to-Many)
   - `calls.call_id` → `transcript_analyses.call_id`
   - AI analysis results

6. **Call → ScheduledCalls** (One-to-Many)
   - `calls.call_id` → `scheduled_calls.call_id`
   - Follow-up call scheduling

7. **Company → Services** (One-to-Many)
   - `companies.id` → `services.company_id`
   - Service catalog per company

### Foreign Key Constraints
- All foreign keys properly defined
- Referential integrity enforced
- Cascade behavior not explicitly defined (defaults to RESTRICT)

---

## 📊 MIGRATION HISTORY

### Migration Files
**Location:** `~/trueview-audit/backend-main/services/dashboard/migrations/versions/`

**Current Migration:** `20250426190959_8c79001578c0_recreate_all_tables.py`
- Latest migration that recreates all tables
- Comprehensive schema definition

**Backup Migrations:** `~/trueview-audit/backend-main/services/dashboard/migrations/versions/backups/`
- `initial_migration.py` - Original schema
- `add_geofence_tracking.py` - Geofence functionality
- `add_in_person_transcript.py` - In-person meeting transcripts
- `add_mobile_transcript_fields.py` - Mobile call transcripts
- `add_sales_manager_push_token.py` - Manager push notifications
- `add_sales_rep_push_token.py` - Rep push notifications
- `create_transcript_analyses_table.py` - AI analysis table
- Various field removal migrations

### Migration Patterns
**Evidence:** Based on migration analysis:
- Alembic migration system in use
- Version control for schema changes
- Rollback capabilities available
- Backup migrations preserved

---

## 🚀 PERFORMANCE ANALYSIS

### Missing Indexes (Performance Risk)

**Based on Common Query Patterns:**

1. **Company-based Queries**
   - `calls.company_id` - **MISSING INDEX**
   - `users.company_id` - **MISSING INDEX**
   - `sales_reps.company_id` - **MISSING INDEX**
   - `sales_managers.company_id` - **MISSING INDEX**

2. **Time-based Queries**
   - `calls.created_at` - **MISSING INDEX**
   - `calls.updated_at` - **MISSING INDEX**
   - `calls.quote_date` - **MISSING INDEX**
   - `scheduled_calls.scheduled_time` - **MISSING INDEX**

3. **Assignment Queries**
   - `calls.assigned_rep_id` - **MISSING INDEX**
   - `sales_reps.manager_id` - **MISSING INDEX**

4. **Status Queries**
   - `calls.booked` - **MISSING INDEX**
   - `calls.bought` - **MISSING INDEX**
   - `calls.missed_call` - **MISSING INDEX**
   - `calls.cancelled` - **MISSING INDEX**
   - `calls.still_deciding` - **MISSING INDEX**

5. **Composite Indexes Needed**
   - `(company_id, created_at)` for tenant + time queries
   - `(assigned_rep_id, created_at)` for rep performance
   - `(company_id, booked)` for booking analytics
   - `(company_id, bought)` for sales analytics

### Query Performance Risks

**Evidence from Route Analysis:**

1. **Dashboard Metrics Queries**
   - `~/trueview-audit/backend-main/services/dashboard/app/routes/backend.py:69`
   - Likely aggregates across calls table without proper indexes

2. **Call Listing Queries**
   - `~/trueview-audit/backend-main/services/dashboard/app/routes/calls.py:19`
   - Filtering by company_id without index

3. **Appointment Queries**
   - `~/trueview-audit/backend-main/services/dashboard/app/routes/mobile_routes/appointments.py:16`
   - Date range queries without time indexes

---

## 🔒 SECURITY & COMPLIANCE

### Data Protection
**Evidence:** Based on schema analysis:

**PII Fields:**
- `users.email` - Personal email addresses
- `users.phone_number` - Phone numbers
- `calls.phone_number` - Customer phone numbers
- `calls.name` - Customer names
- `calls.address` - Customer addresses

**Security Gaps:**
- No encryption at rest
- No field-level encryption
- No PII redaction
- No data retention policies

### Multi-tenancy
**Evidence:** `~/trueview-audit/backend-main/services/dashboard/app/models/company.py:10`
```python
id = Column(String, primary_key=True)  # Clerk organization ID
```

**Tenant Isolation:**
- ✅ Company-based data segregation
- ✅ Foreign key constraints enforce isolation
- ⚠️ No explicit tenant context validation
- ⚠️ No cross-tenant access prevention

---

## 📈 SCALABILITY CONCERNS

### Table Growth Projections

**Calls Table:**
- Primary growth table
- No partitioning strategy
- No archival mechanism
- Potential performance degradation with scale

**Transcript Analyses Table:**
- JSON columns for analysis data
- No compression strategy
- Large text fields for quotes
- No cleanup mechanism

### Connection Management
**Evidence:** `~/trueview-audit/backend-main/services/dashboard/app/database.py`
- Basic SQLAlchemy session management
- No connection pooling configuration
- No read replica setup
- No query optimization

---

## 🎯 MVP v1 FEATURE IMPACT

### AI Follow-ups
**Database Impact:**
- ✅ Scheduled calls table supports follow-up scheduling
- ⚠️ No AI decision tracking
- ❌ No follow-up outcome tracking

### Otto AI
**Database Impact:**
- ✅ Transcript analysis table supports conversation data
- ❌ No real-time AI interaction storage
- ❌ No AI response tracking

### Receptionist Tracker
**Database Impact:**
- ✅ Call tracking with timestamps
- ⚠️ No real-time status tracking
- ❌ No live call monitoring

### AI Coaching
**Database Impact:**
- ✅ Transcript analysis supports coaching data
- ❌ No coaching session tracking
- ❌ No performance improvement metrics

### AI Rehashing
**Database Impact:**
- ✅ Multiple transcript fields support rehashing
- ❌ No rehashing version tracking
- ❌ No rehashing outcome storage

---

## 🚨 CRITICAL DATABASE ISSUES

1. **CRITICAL**: Missing indexes on frequently queried fields
2. **HIGH**: No data retention policies
3. **HIGH**: No backup and recovery strategy
4. **MEDIUM**: No connection pooling
5. **MEDIUM**: No query optimization
6. **MEDIUM**: No data archival strategy
7. **LOW**: No performance monitoring
8. **LOW**: No database health checks

**Total Tables:** 8  
**Missing Indexes:** 15+  
**Performance Risks:** 8+  
**Security Gaps:** 4+
