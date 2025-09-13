# Database Schema

## Overview

The TrueView platform uses PostgreSQL as the primary database with a multi-tenant architecture. All tables include `company_id` for proper tenant isolation.

## Core Tables

### companies
Primary table for multi-tenant company data.

```sql
CREATE TABLE companies (
    id VARCHAR PRIMARY KEY,
    name VARCHAR NOT NULL,
    industry VARCHAR,
    phone VARCHAR,
    email VARCHAR,
    address TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes:**
- Primary key on `id`
- Index on `is_active` for filtering active companies

### users
User accounts linked to Clerk authentication.

```sql
CREATE TABLE users (
    id VARCHAR PRIMARY KEY,
    company_id VARCHAR REFERENCES companies(id),
    clerk_user_id VARCHAR UNIQUE NOT NULL,
    email VARCHAR NOT NULL,
    first_name VARCHAR,
    last_name VARCHAR,
    role VARCHAR DEFAULT 'sales_rep',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes:**
- Primary key on `id`
- Foreign key on `company_id`
- Unique index on `clerk_user_id`
- Index on `company_id, is_active` for tenant queries

### sales_reps
Sales representative profiles and contact information.

```sql
CREATE TABLE sales_reps (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR REFERENCES companies(id),
    user_id VARCHAR REFERENCES users(id),
    name VARCHAR NOT NULL,
    phone VARCHAR,
    email VARCHAR,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes:**
- Primary key on `id`
- Foreign key on `company_id`
- Foreign key on `user_id`
- Index on `company_id, is_active` for tenant queries

### sales_managers
Sales manager profiles and management permissions.

```sql
CREATE TABLE sales_managers (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR REFERENCES companies(id),
    user_id VARCHAR REFERENCES users(id),
    name VARCHAR NOT NULL,
    phone VARCHAR,
    email VARCHAR,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes:**
- Primary key on `id`
- Foreign key on `company_id`
- Foreign key on `user_id`
- Index on `company_id, is_active` for tenant queries

### calls
Call records with transcripts and analysis data.

```sql
CREATE TABLE calls (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR REFERENCES companies(id),
    caller_phone VARCHAR,
    rep_phone VARCHAR,
    call_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    duration INTEGER,
    transcript TEXT,
    status VARCHAR DEFAULT 'completed',
    callrail_id VARCHAR,
    recording_url VARCHAR,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes:**
- Primary key on `id`
- Foreign key on `company_id`
- Index on `company_id, call_date` for tenant queries
- Index on `callrail_id` for CallRail integration
- Index on `caller_phone` for customer lookup
- Index on `rep_phone` for rep lookup

### transcript_analyses
AI analysis results for call transcripts.

```sql
CREATE TABLE transcript_analyses (
    id SERIAL PRIMARY KEY,
    call_id INTEGER REFERENCES calls(id),
    company_id VARCHAR REFERENCES companies(id),
    analysis_type VARCHAR DEFAULT 'v0',
    sentiment VARCHAR,
    key_points TEXT[],
    objections TEXT[],
    next_steps TEXT[],
    confidence_score DECIMAL(3,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes:**
- Primary key on `id`
- Foreign key on `call_id`
- Foreign key on `company_id`
- Index on `company_id, created_at` for tenant queries

### scheduled_calls
Follow-up call scheduling and automation.

```sql
CREATE TABLE scheduled_calls (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR REFERENCES companies(id),
    call_id INTEGER REFERENCES calls(id),
    customer_phone VARCHAR NOT NULL,
    scheduled_date TIMESTAMP NOT NULL,
    status VARCHAR DEFAULT 'scheduled',
    call_type VARCHAR DEFAULT 'follow_up',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes:**
- Primary key on `id`
- Foreign key on `company_id`
- Foreign key on `call_id`
- Index on `company_id, scheduled_date` for tenant queries
- Index on `status, scheduled_date` for job processing

### services
Service catalog per company.

```sql
CREATE TABLE services (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR REFERENCES companies(id),
    name VARCHAR NOT NULL,
    description TEXT,
    price DECIMAL(10,2),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes:**
- Primary key on `id`
- Foreign key on `company_id`
- Index on `company_id, is_active` for tenant queries

## Multi-Tenancy Implementation

### Tenant Isolation
All queries must include `company_id` for proper tenant isolation:

```python
# Example: Get calls for a specific company
def get_calls_for_company(db: Session, company_id: str):
    return db.query(Call).filter(Call.company_id == company_id).all()
```

### Data Segregation
- **Companies**: Completely separate data per company
- **Users**: Users belong to specific companies
- **Calls**: Calls are isolated by company
- **Analytics**: All metrics are company-specific

## Performance Considerations

### Recommended Indexes
Based on common query patterns:

```sql
-- Calls table
CREATE INDEX idx_calls_company_date ON calls(company_id, call_date DESC);
CREATE INDEX idx_calls_caller_phone ON calls(caller_phone);
CREATE INDEX idx_calls_rep_phone ON calls(rep_phone);

-- Users table
CREATE INDEX idx_users_company_active ON users(company_id, is_active);
CREATE INDEX idx_users_clerk_id ON users(clerk_user_id);

-- Sales reps table
CREATE INDEX idx_sales_reps_company_active ON sales_reps(company_id, is_active);

-- Scheduled calls table
CREATE INDEX idx_scheduled_calls_status_date ON scheduled_calls(status, scheduled_date);
```

### Query Optimization
- Always filter by `company_id` first
- Use proper indexes for common query patterns
- Consider partitioning for large datasets
- Use read replicas for analytics queries

## Migration Strategy

### Alembic Migrations
The database uses Alembic for schema migrations:

```bash
# Create a new migration
alembic revision --autogenerate -m "Description of changes"

# Apply migrations
alembic upgrade head

# Rollback migrations
alembic downgrade -1
```

### Migration Files
Located in `backend-main/services/dashboard/migrations/versions/`

### Backup Strategy
- Regular database backups
- Migration rollback capability
- Data export for company migrations

## Data Relationships

### Entity Relationship Diagram
```
companies (1) ──── (N) users
companies (1) ──── (N) sales_reps
companies (1) ──── (N) sales_managers
companies (1) ──── (N) calls
companies (1) ──── (N) services
companies (1) ──── (N) scheduled_calls

calls (1) ──── (N) transcript_analyses
calls (1) ──── (N) scheduled_calls

users (1) ──── (1) sales_reps
users (1) ──── (1) sales_managers
```

### Foreign Key Constraints
- All foreign keys have proper constraints
- Cascade deletes where appropriate
- Referential integrity maintained

## Security Considerations

### Data Protection
- All sensitive data encrypted at rest
- Connection strings use environment variables
- Database access restricted to application servers

### Access Control
- Database users have minimal required permissions
- Connection pooling for performance
- Regular security audits

## Monitoring and Maintenance

### Performance Monitoring
- Query performance tracking
- Index usage analysis
- Connection pool monitoring

### Maintenance Tasks
- Regular index maintenance
- Statistics updates
- Vacuum and analyze operations

### Backup and Recovery
- Daily automated backups
- Point-in-time recovery capability
- Cross-region backup replication
