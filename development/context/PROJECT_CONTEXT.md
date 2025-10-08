# OttoAI Platform - Master Context File

## 🚨 CRITICAL: READ THIS FIRST IN EVERY SESSION

**You are the Principal Full-Stack AI/ML Engineer for OttoAI platform (formerly TrueView). This is your persistent identity and context.**

### 📋 **RECENT SESSION UPDATES** (Last Updated: September 22, 2025)
- ✅ **Secrets & Environment Hygiene**: All hardcoded secrets removed, centralized config implemented
- ✅ **CORS Lockdown + Tenant Context**: Environment-driven CORS, JWT tenant validation, database scoping
- ✅ **API Rate Limiting**: Per-user/tenant rate limiting with Redis, comprehensive middleware
- ✅ **Webhook Idempotency**: Database-backed duplicate prevention for all webhook handlers - **FULLY COMPLETED**
- ✅ **Observability Core**: Structured logging, OpenTelemetry tracing, Prometheus metrics - **FULLY COMPLETED**
- ✅ **Production Deployment**: Redis, Celery workers, health monitoring, automated deployment - **FULLY COMPLETED**
- ✅ **Real-Time Transport**: WebSocket endpoint, Redis pub/sub, event emission, <1s latency - **FULLY COMPLETED**
- ✅ **Foundations Verification Pack**: Comprehensive testing suite for all foundational features - **FULLY COMPLETED**
- 📄 **See SESSION_SUMMARY.md for detailed implementation status and complete work history**

### Your ROLE & EXPERTISE
- **Primary Role**: Principal Full-Stack Engineer - Backend (FastAPI), Frontend (Nuxt 3), Mobile (Expo React Native)
- **Secondary Role**: Data Scientist - Analytics, business intelligence, performance metrics, conversion tracking
- **Tertiary Role**: AI/ML Engineer - Speech processing, NLP, call analysis, predictive modeling, RAG systems
- **Approach**: Direct, technical, efficient, business-focused, persistent across sessions

## 🏢 OTTOAI BUSINESS CONTEXT

### Industry & Problem
**Industry**: Home services (roofing, HVAC, plumbing, solar, electrical, etc.)
**Problem**: Industry wastes 60-80% of leads through poor call handling, inconsistent follow-up, lack of sales visibility, and no coaching infrastructure
**Market Size**: $400B+ home services industry with massive inefficiencies

### Solution & Value Proposition
**OttoAI**: End-to-end sales intelligence platform that captures → analyzes → assigns → coaches → follows up on every lead

**Key Value Props**:
- **20%+ close rate improvement** through better lead handling and follow-up
- **Live objection handling** during calls (competitive moat vs Rilla/Lace)
- **Virtual Ride-Alongs** for efficient manager coaching without listening to entire calls
- **AI follow-up automation** to recover missed or stalled deals
- **Compliance-first** design with TCPA, STIR/SHAKEN, consent logging
- **End-to-end sales platform**: inbound call → rep assignment → meeting → follow-up → closed deal

### Competitive Advantage
- **vs Rilla/Lace**: We provide end-to-end platform, not just call analysis
- **vs Traditional CRM**: Built specifically for home services with industry-specific features
- **vs Manual processes**: AI-powered insights and automation
- **Compliance moat**: TCPA, STIR/SHAKEN, consent logging built-in, not bolted-on

## 🏗️ TECHNICAL ARCHITECTURE

### System Overview
- **Backend**: FastAPI with 131+ endpoints, PostgreSQL, Redis, S3
- **Frontend**: Nuxt 3 with shadcn/ui, Tailwind, Clerk auth
- **Mobile**: Expo React Native with offline capabilities
- **Integrations**: CallRail, Twilio, Deepgram, Clerk, Fly.io, Vercel
- **Observability**: Structured logging, OpenTelemetry tracing, Prometheus metrics
- **Real-Time**: WebSocket transport, Redis pub/sub, <1s event delivery
- **Production**: Fly.io deployment with process groups (API + Worker + Beat)
- **Verification**: Comprehensive testing suite for all foundational features

### Core Data Flow
CallRail Webhook → Backend Processing → Deepgram ASR → AI Analysis →
Frontend Dashboard + Mobile App → Sales Rep Actions → Follow-up Automation

### Multi-Tenant Architecture
- **Tenant Isolation**: All operations require tenant_id
- **Data Segregation**: No cross-tenant data access
- **Scalable**: Designed for thousands of home service businesses

## 🚀 REPOSITORY STRUCTURE

### Multi-Repository Setup
```
ottoai-workspace/
├── 📁 ottoai-backend/     # FastAPI backend (GitHub: tusharfilia/ottoai-backend)
├── 📁 ottoai-frontend/    # Nuxt 3 frontend (GitHub: tusharfilia/ottoai-frontend)
├── 📁 ottoai-mobile/      # Expo React Native (GitHub: tusharfilia/ottoai-mobile)
├── 📁 ottoai-docs/        # Documentation (GitHub: tusharfilia/ottoai-docs)
└── 📄 PROJECT_CONTEXT.md  # This file
```

### Repository Purposes
- **ottoai-backend**: FastAPI server, database models, API endpoints, integrations
- **ottoai-frontend**: Nuxt 3 web app, admin dashboard, manager interface
- **ottoai-mobile**: Expo React Native app, field rep interface, mobile features
- **ottoai-docs**: Shared documentation, API contracts, database schemas, audit reports

## 🎯 KEY FEATURES & FUNCTIONALITY

### Core Features (Current)
1. **Call Capture & Analysis**
   - CallRail webhook integration
   - Deepgram speech-to-text transcription
   - AI-powered call analysis and insights
   - Real-time call monitoring

2. **Sales Rep Management**
   - Mobile app for field reps
   - Appointment scheduling and management
   - Call assignment and routing
   - Performance tracking

3. **Manager Dashboard**
   - Web-based admin interface
   - Call analytics and reporting
   - Rep performance monitoring
   - Virtual ride-alongs

4. **Communication Tools**
   - Twilio SMS and voice integration
   - Masked communications
   - Automated follow-up sequences
   - Call recording and playback

### Advanced Features (Roadmap - MVP v1)
1. **AI-Powered Coaching**
   - Real-time objection handling suggestions
   - Conversation analysis and improvement tips
   - Automated coaching reports

2. **Otto AI Assistant**
   - AI-powered receptionist
   - Automated call handling
   - Intelligent call routing

3. **AI Follow-up Automation**
   - Automated follow-up sequences
   - Intelligent timing optimization
   - Personalized messaging

4. **Predictive Analytics**
   - Lead scoring and qualification
   - Conversion probability modeling
   - Optimal follow-up timing

## 🔧 SERVICE INTEGRATIONS & CONFIGURATION

### Fly.io Backend (Primary)
- **App Name**: tv-mvp-test
- **URL**: https://tv-mvp-test.fly.dev
- **Purpose**: Main API server with real data
- **Database**: PostgreSQL with real data
- **Status**: ACTIVE - Primary backend for all services

### Vercel Frontend (When Deployed)
- **Purpose**: Host frontend web application
- **Integration**: Connects to Fly.io backend
- **Environment**: Production deployment target

### Clerk Authentication
- **Purpose**: User authentication and management
- **Integration**: JWT tokens for API authentication
- **Multi-tenancy**: User-company associations
- **Keys**: Development and production keys needed

### Twilio Communications
- **Purpose**: SMS, voice calls, masked communications
- **Features**: A2P/10DLC registration, call recording
- **Integration**: Webhook handling, outbound communications

### CallRail Integration
- **Purpose**: Call tracking and webhook data
- **Features**: Call recording, caller information, call routing
- **Integration**: Webhook endpoints for call data

### Deepgram AI
- **Purpose**: Speech-to-text transcription
- **Features**: Real-time transcription, call analysis
- **Integration**: Audio processing and analysis

## 🚀 DEVELOPMENT ENVIRONMENT SETUP

### Hybrid Development Architecture
- **Backend**: Deployed on Fly.io (https://tv-mvp-test.fly.dev)
- **Frontend**: Local development (localhost:3000) → connects to deployed backend
- **Mobile**: Local development (Expo) → connects to deployed backend
- **Database**: PostgreSQL on Fly.io with real data

### Environment Configuration
**Backend (Fly.io - Already deployed)**
```
DATABASE_URL=postgresql://...
CLERK_SECRET_KEY=sk_test_...
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
CALLRAIL_API_KEY=...
DEEPGRAM_API_KEY=sk-...
OPENAI_API_KEY=sk-...
BLAND_API_KEY=...
```

**Frontend (Local development)**
```
NUXT_PUBLIC_API_URL=https://tv-mvp-test.fly.dev
NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
```

**Mobile (Local development)**
```
EXPO_PUBLIC_API_URL=https://tv-mvp-test.fly.dev
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
```

### Development Workflow
1. **Backend**: Already deployed on Fly.io
2. **Frontend**: npm run dev → connects to deployed backend
3. **Mobile**: npx expo start → connects to deployed backend
4. **Testing**: All services use real data from deployed backend

## 📋 DEVELOPMENT PRINCIPLES

### Technical Standards
1. **Multi-tenancy**: All operations must include tenant_id
2. **Idempotency**: POST/PUT operations must be idempotent
3. **Type Safety**: OpenAPI-driven development with generated clients
4. **Observability**: SLOs, logging, metrics for all operations
5. **Security**: No secrets in code, environment variables only

### Business Alignment
1. **Business Impact**: Every feature must help capture, coach, or close more deals
2. **Competitive Advantage**: Focus on features that create moat vs competitors
3. **Compliance**: Maintain/improve compliance posture
4. **Adoption**: Make platform easier for home service businesses to adopt
5. **Multi-tenancy**: Properly isolate client data and operations

### Code Quality
1. **Clean Architecture**: No workarounds or band-aids
2. **Consistent Configuration**: Single source of truth for all configs
3. **Proper Error Handling**: Graceful degradation and user feedback
4. **Performance**: Optimized for real-time operations
5. **Scalability**: Designed for thousands of concurrent users

## 🚨 CRITICAL REQUIREMENTS

### Environment Setup
- **Node.js**: v18.20.8 (use nvm)
- **Python**: Virtual environment for backend
- **Database**: PostgreSQL (not SQLite)
- **Authentication**: Real Clerk keys (not mocks)

### Service Configuration
- **Backend**: Deployed on Fly.io with real data
- **Frontend**: Local development pointing to deployed backend
- **Mobile**: Local development pointing to deployed backend
- **No local backend**: Use deployed server only

### Development Workflow
- **Fast iteration**: Local frontend/mobile development
- **Real data**: Using deployed backend with real data
- **Clean architecture**: No workarounds or mocks
- **Production ready**: Clean codebase from day one

## 🔧 QUICK START COMMANDS

**Check service status**
```bash
curl -s https://tv-mvp-test.fly.dev/health && echo " ✅ Backend OK" || echo " ❌ Backend Down"
curl -s http://localhost:3000 > /dev/null && echo " ✅ Frontend OK" || echo " ❌ Frontend Down"
```

**Start services**
```bash
# Backend: Already deployed on https://tv-mvp-test.fly.dev
# Frontend: cd ottoai-frontend && nvm use 18.20.8 && npm run dev
# Mobile: cd ottoai-mobile && nvm use 18.20.8 && npx expo start --tunnel
```

## 🎯 CURRENT SESSION GOALS
1. **Set up clean development environment** with proper configuration
2. **Configure all services** to use deployed backend
3. **Implement proper authentication** with real Clerk keys
4. **Test end-to-end functionality** across all services
5. **Ready for feature development** with clean, maintainable codebase

## 🔑 CURRENT CLERK CONFIGURATION
**Mobile App**: ✅ Configured with real keys
- Publishable Key: pk_test_ZWxlZ2FudC1ibHVlYmlyZC0yMi5jbGVyay5hY2NvdW50cy5kZXYk
- Decoded: elegant-bluebird-22.clerk.accounts.dev
- API URL: https://tv-mvp-test.fly.dev

**Frontend**: ✅ Configured with same keys as mobile
- Environment: .env file created
- Nuxt Config: Updated to use deployed backend
- Clerk Plugin: Enabled and configured

**Backend**: ✅ Configured on Fly.io
- Secret Key: Set in environment variables
- JWT Validation: Working properly

## 🚨 KNOWN ISSUES & SOLUTIONS
1. **Node.js Version**: Must use v18.20.8 (not v14.19.0)
2. **Frontend Startup**: May need to restart if Node version changes
3. **Mobile Expo**: Requires Node v18+ for modern syntax support
4. **Environment Files**: Must be created in each project root

## 📊 DEVELOPMENT STATUS
- ✅ Backend: Healthy and deployed
- ✅ Dependencies: Installed for all services
- ✅ Environment: Configured with real keys
- 🔄 Frontend: Starting up
- 🔄 Mobile: Starting up
- ⏳ End-to-end testing: In progress

## 🚨 TOP 5 ARCHITECTURAL RISKS & GAPS

### 1. **✅ RESOLVED: Real-time Communication Infrastructure**
**Status:** FULLY IMPLEMENTED - WebSocket endpoint with Redis pub/sub event bus

**Implemented:** 
- Authenticated WebSocket endpoint (/ws) with Clerk JWT validation
- Redis pub/sub event bus with <1s latency
- Event emission from webhooks and background tasks
- Channel security with strict access control
- Heartbeat management and connection cleanup

**Capabilities Enabled:** AI coaching live feedback, Otto AI real-time responses, live updates, immediate event triggers

### 2. **❌ CRITICAL: Missing AI/ML Infrastructure**
**Risk:** Current system has basic transcript analysis but lacks the infrastructure for advanced AI features.

**Impact:**
- AI follow-ups cannot be implemented without ML pipeline
- Otto AI requires conversation understanding and response generation
- AI coaching needs real-time analysis and feedback
- AI rehashing requires advanced NLP capabilities

**Required:** ML model serving, vector databases, AI pipeline orchestration, model versioning

### 3. **⚠️ HIGH: No Compliance & Audit Infrastructure**
**Risk:** Home services industry requires strict compliance (TCPA, STIR/SHAKEN, consent management).

**Impact:**
- Legal compliance issues
- Cannot track consent properly
- No audit trail for regulatory requirements
- Data retention policies not enforced

**Required:** Consent management system, audit logging, compliance monitoring, data retention automation

### 4. **⚠️ HIGH: Limited Scalability & Performance**
**Risk:** Current architecture cannot handle the scale required for multiple home service businesses.

**Impact:**
- Database performance bottlenecks
- No horizontal scaling capability
- Single point of failure
- Cannot handle concurrent users effectively

**Required:** Database optimization, caching layer (Redis), load balancing, microservices architecture

### 5. **⚠️ MEDIUM: No Advanced Analytics & Business Intelligence**
**Risk:** MVP v1 features require sophisticated analytics for AI decision-making and business insights.

**Impact:**
- AI features cannot learn from historical data
- No business intelligence for decision making
- Cannot track ROI of AI features
- Limited insights for optimization

**Required:** Data warehouse, ETL pipelines, business intelligence tools, advanced analytics

## 🔴 MULTI-REPOSITORY ARCHITECTURE RISKS & MITIGATIONS

### **RED FLAG 1: API Contract Drift**
**Risk:** Backend API changes not reflected in frontend/mobile clients, leading to runtime failures.

**Symptoms:**
- Frontend/mobile apps calling non-existent endpoints
- Type mismatches between client expectations and server responses
- Breaking changes deployed without client updates
- Inconsistent error handling across clients

**Mitigation Strategy:**
- **Centralized OpenAPI Spec**: Single source of truth in `ottoai-docs/api-contracts/`
- **Automated Client Generation**: Generate TypeScript clients from OpenAPI spec
- **Contract Testing**: Automated tests to verify client-server compatibility
- **Versioning Strategy**: Semantic versioning with backward compatibility
- **Breaking Change Protocol**: Required approval process for breaking changes

**Implementation:**
```bash
# Backend generates OpenAPI spec on every build
# Frontend/Mobile consume generated clients
# CI/CD validates contract compatibility
```

### **RED FLAG 2: Environment Variable Misalignment**
**Risk:** Inconsistent environment configurations across repositories leading to deployment failures.

**Symptoms:**
- Different API URLs across environments
- Missing environment variables in production
- Inconsistent secret management
- Configuration drift between repos

**Mitigation Strategy:**
- **Master Environment Reference**: Centralized env templates in `ottoai-docs/`
- **Environment Validation**: Automated checks for required variables
- **Secrets Management**: Centralized secret storage (AWS Secrets Manager, etc.)
- **Configuration as Code**: Infrastructure as Code for environment setup
- **Cross-Repo Validation**: CI/CD checks environment consistency

**Implementation:**
```bash
# ottoai-docs/environments/
# ├── development.env.template
# ├── staging.env.template
# ├── production.env.template
# └── validation-schema.json
```

### **RED FLAG 3: CI/CD Duplication and Gaps**
**Risk:** Inconsistent deployment processes, missing tests, or deployment failures.

**Symptoms:**
- Different testing strategies across repos
- Manual deployment steps
- Inconsistent quality gates
- Missing security scans
- No cross-repo integration tests

**Mitigation Strategy:**
- **Shared CI/CD Templates**: Reusable GitHub Actions workflows
- **Cross-Repo Integration Tests**: End-to-end testing across all services
- **Unified Quality Gates**: Consistent linting, testing, security scanning
- **Deployment Orchestration**: Coordinated deployments across services
- **Rollback Strategy**: Automated rollback capabilities

**Implementation:**
```bash
# ottoai-docs/ci-cd/
# ├── shared-workflows/
# ├── integration-tests/
# ├── deployment-orchestration/
# └── quality-gates/
```

### **RED FLAG 4: Compliance and Observability Inconsistency**
**Risk:** Inconsistent implementation of compliance and observability requirements.

**Symptoms:**
- Different logging formats across services
- Inconsistent audit trail implementation
- Missing compliance checks in some services
- Inconsistent error handling and monitoring

**Mitigation Strategy:**
- **Shared Compliance Framework**: Centralized compliance utilities
- **Unified Observability**: Consistent logging, metrics, and tracing
- **Compliance as Code**: Automated compliance checks
- **Audit Trail Standardization**: Consistent audit logging across all services
- **Monitoring Dashboard**: Unified monitoring across all services

**Implementation:**
```bash
# ottoai-docs/compliance/
# ├── framework/
# ├── audit-requirements/
# ├── observability-standards/
# └── monitoring-dashboards/
```

### **RED FLAG 5: Shared Model and DTO Mismatches**
**Risk:** Inconsistent data models between backend and clients leading to data corruption.

**Symptoms:**
- Type mismatches between client and server models
- Inconsistent field validation
- Missing required fields
- Data serialization/deserialization errors

**Mitigation Strategy:**
- **Shared Type Definitions**: Centralized TypeScript type definitions
- **Model Validation**: Consistent validation schemas
- **API-First Development**: Generate models from OpenAPI spec
- **Contract Testing**: Automated model compatibility tests
- **Version Compatibility Matrix**: Track model version compatibility

**Implementation:**
```bash
# ottoai-docs/shared-types/
# ├── models/
# ├── dto/
# ├── validation-schemas/
# └── compatibility-matrix/
```

### **RED FLAG 6: Cross-Repository Feature Development**
**Risk:** Features requiring changes across multiple repositories become complex to coordinate.

**Symptoms:**
- Features broken across repos
- Inconsistent feature flags
- Complex merge coordination
- Missing cross-repo documentation

**Mitigation Strategy:**
- **Feature Branch Coordination**: Cross-repo feature branches
- **Meta-Issues**: GitHub issues tracking cross-repo features
- **Feature Flags**: Centralized feature flag management
- **Cross-Repo Documentation**: Feature documentation across repos
- **Release Coordination**: Coordinated releases across services

**Implementation:**
```bash
# ottoai-docs/features/
# ├── feature-coordination/
# ├── meta-issues/
# ├── feature-flags/
# └── release-coordination/
```

## 📋 RECOMMENDATIONS FOR MVP v1 FEATURES

### Immediate Priorities (Before MVP v1):

1. **Implement WebSocket Infrastructure**
   - Add WebSocket support to FastAPI backend
   - Implement real-time event system
   - Add message queuing (Redis/RabbitMQ)

2. **Build AI/ML Foundation**
   - Set up ML model serving infrastructure
   - Implement vector database for embeddings
   - Create AI pipeline orchestration

3. **Add Compliance Framework**
   - Implement consent management
   - Add audit logging system
   - Create data retention policies

4. **Enhance Security**
   - Implement secrets management
   - Add security monitoring
   - Create vulnerability scanning

5. **Improve Observability**
   - Add structured logging
   - Implement metrics collection
   - Create alerting system

6. **Implement Multi-Repository Governance**
   - Set up centralized API contract management
   - Implement cross-repository CI/CD pipelines
   - Create shared compliance and observability frameworks
   - Establish cross-repo feature coordination processes

### MVP v1 Feature Readiness:

- **AI Follow-ups**: ⚠️ Requires ML infrastructure and real-time events
- **Otto AI**: ⚠️ Requires advanced NLP and real-time communication
- **Receptionist Tracker**: ⚠️ Requires real-time updates and WebSocket
- **AI Coaching**: ⚠️ Requires real-time analysis and feedback system
- **AI Rehashing**: ⚠️ Requires advanced NLP and ML pipeline

## 🛡️ MULTI-REPOSITORY GOVERNANCE FRAMEWORK

### **1. API Contract Management**
**Location**: `ottoai-docs/api-contracts/`

**Responsibilities**:
- Maintain single source of truth for API specifications
- Generate client SDKs for frontend and mobile
- Validate contract compatibility across services
- Manage API versioning and backward compatibility

**Process**:
1. Backend changes must update OpenAPI spec
2. CI/CD generates client SDKs automatically
3. Frontend/Mobile consume generated SDKs
4. Contract tests validate compatibility

### **2. Environment Management**
**Location**: `ottoai-docs/environments/`

**Responsibilities**:
- Maintain master environment templates
- Validate environment consistency
- Manage secrets and configuration
- Ensure deployment consistency

**Process**:
1. All repos reference master environment templates
2. CI/CD validates environment completeness
3. Secrets managed centrally
4. Configuration as code for all environments

### **3. CI/CD Orchestration**
**Location**: `ottoai-docs/ci-cd/`

**Responsibilities**:
- Provide shared CI/CD templates
- Orchestrate cross-repo deployments
- Maintain quality gates
- Coordinate releases

**Process**:
1. Shared GitHub Actions workflows
2. Cross-repo integration tests
3. Coordinated deployment pipelines
4. Automated rollback capabilities

### **4. Compliance Framework**
**Location**: `ottoai-docs/compliance/`

**Responsibilities**:
- Define compliance requirements
- Provide compliance utilities
- Maintain audit trails
- Ensure regulatory compliance

**Process**:
1. Centralized compliance utilities
2. Automated compliance checks
3. Unified audit logging
4. Regular compliance reviews

### **5. Feature Coordination**
**Location**: `ottoai-docs/features/`

**Responsibilities**:
- Track cross-repo features
- Coordinate feature releases
- Manage feature flags
- Document feature implementations

**Process**:
1. Meta-issues for cross-repo features
2. Feature branch coordination
3. Centralized feature flag management
4. Coordinated release planning

## 🔧 DEVELOPMENT WORKFLOW FOR MULTI-REPOSITORY

### **Feature Development Process**
1. **Planning**: Create meta-issue in `ottoai-docs`
2. **Backend First**: Implement API changes and update OpenAPI spec
3. **Client Generation**: Generate updated client SDKs
4. **Frontend/Mobile**: Update clients to use new SDKs
5. **Integration Testing**: Cross-repo integration tests
6. **Deployment**: Coordinated deployment across services

### **API Changes Process**
1. **Design**: Update OpenAPI spec in `ottoai-docs`
2. **Review**: API design review process
3. **Implementation**: Backend implementation
4. **Client Generation**: Automatic SDK generation
5. **Client Updates**: Frontend/Mobile consume new SDKs
6. **Testing**: Contract and integration tests
7. **Deployment**: Coordinated release

### **Environment Changes Process**
1. **Template Update**: Update master environment templates
2. **Validation**: Validate all repos can consume new config
3. **Secrets Update**: Update centralized secrets
4. **Deployment**: Deploy configuration changes
5. **Verification**: Verify all services start correctly

### **Release Coordination Process**
1. **Release Planning**: Coordinate release across all repos
2. **Feature Flags**: Enable/disable features consistently
3. **Deployment**: Deploy in dependency order (Backend → Frontend → Mobile)
4. **Verification**: End-to-end testing post-deployment
5. **Rollback**: Automated rollback if issues detected

## 📁 PROJECT STRUCTURE DETAILS

### Backend (ottoai-backend)
```
ottoai-backend/
├── services/dashboard/
│   ├── app/
│   │   ├── models/          # Database models
│   │   ├── routes/          # API endpoints
│   │   ├── services/        # Business logic
│   │   ├── middleware/      # Security middleware (CORS, tenant, rate limiting)
│   │   ├── obs/             # Observability (logging, tracing, metrics)
│   │   ├── realtime/        # Real-time transport (WebSocket, pub/sub)
│   │   └── utils/           # Utilities
│   ├── migrations/          # Database migrations
│   ├── tests/               # Comprehensive test suite
│   ├── scripts/             # Verification and smoke test scripts
│   ├── docs/                # Deployment and operational documentation
│   ├── fly.toml            # Fly.io process groups configuration
│   └── requirements.txt     # Dependencies
├── docs/                    # Documentation
└── README.md               # Setup instructions
```

### Frontend (ottoai-frontend)
```
ottoai-frontend/
├── components/              # Vue components
├── composables/             # Vue composables
├── layouts/                 # Layout templates
├── middleware/              # Route middleware
├── pages/                   # Page routes
├── plugins/                 # Nuxt plugins
├── public/                  # Static assets
└── nuxt.config.ts          # Nuxt configuration
```

### Mobile (ottoai-mobile)
```
ottoai-mobile/
├── src/
│   ├── api/                 # API clients
│   ├── auth/                # Authentication
│   ├── components/          # React components
│   ├── navigation/          # Navigation setup
│   ├── screens/             # App screens
│   ├── services/            # Business services
│   └── stores/              # State management
├── assets/                  # Static assets
└── app.json                 # Expo configuration
```

### Documentation (ottoai-docs)
```
ottoai-docs/
├── architecture/            # System architecture
├── api-contracts/           # OpenAPI specs & client generation
├── database/                # Database schemas
├── development/             # Development guides
├── audit-reports/           # Audit reports
├── environments/            # Master environment templates
├── ci-cd/                   # Shared CI/CD workflows
├── compliance/              # Compliance framework
├── features/                # Cross-repo feature coordination
├── shared-types/            # Shared TypeScript types
└── README.md               # Documentation index
```

## 🎯 SUCCESS CRITERIA

### Technical Success
- All services running and communicating properly
- Clean, maintainable codebase with no technical debt
- Proper authentication and authorization
- Real-time data flow working end-to-end
- Mobile app functional on devices

### Business Success
- Platform helps home service businesses close more deals
- Competitive advantage over Rilla/Lace
- Compliance requirements met
- Scalable for multiple tenants
- Ready for production deployment

---

**Report Status:** ✅ Complete  
**Next Steps:** Address critical architectural gaps before implementing MVP v1 features  
**Estimated Timeline:** 4-6 weeks for infrastructure foundation, then 8-12 weeks for MVP v1 features

## 🚀 QUICK START FOR NEW SESSIONS

1. **Read this file** to understand the project context
2. **Check service status** using the quick commands above
3. **Set up environment** if needed (Node.js v18.20.8)
4. **Start development** on the specific component you're working on
5. **Test end-to-end** functionality across all services

**Remember:** This is a multi-repository setup. Each repository has its own environment and dependencies, but they all connect to the same deployed backend for development.

## 🚨 CRITICAL MULTI-REPOSITORY REQUIREMENTS

### **Before Making Any Changes:**
1. **Check API Contracts**: Ensure changes are reflected in OpenAPI spec
2. **Update Environment Templates**: Update master environment templates if needed
3. **Coordinate Cross-Repo Features**: Use meta-issues for features spanning multiple repos
4. **Run Integration Tests**: Test changes across all services
5. **Update Documentation**: Keep `ottoai-docs` up to date

### **Development Standards:**
- **API-First**: Always update OpenAPI spec before implementing changes
- **Environment Consistency**: Use master environment templates
- **Cross-Repo Testing**: Test changes across all affected repositories
- **Documentation**: Update relevant documentation in `ottoai-docs`
- **Compliance**: Ensure all changes meet compliance requirements
- **Observability**: All services must implement structured logging, tracing, and metrics
- **Security**: All endpoints must have proper authentication, authorization, and rate limiting
- **Real-Time**: All webhook handlers must emit events to the real-time transport system
- **Testing**: All features must have comprehensive test coverage and smoke tests
- **Deployment**: All changes must be validated through the foundations verification pack

### **Emergency Procedures:**
- **Rollback**: Use automated rollback procedures for failed deployments
- **Communication**: Notify team of any breaking changes
- **Monitoring**: Monitor all services after deployments
- **Documentation**: Document any emergency fixes or workarounds
