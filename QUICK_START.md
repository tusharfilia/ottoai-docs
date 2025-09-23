# OttoAI Platform - Quick Start Guide

## **🚀 For New Sessions - Read This First**

### **Essential Context Files**
1. **`PROJECT_CONTEXT.md`** - Complete platform overview and architecture
2. **`SESSION_SUMMARY.md`** - **COMPLETE WORK HISTORY & CURRENT STATE** (use when context is high)
3. **`QUICK_START.md`** - Quick reference guide (this file)
4. **`README.md`** - Development setup instructions

### **Current Platform Status**
- **Backend**: ✅ Deployed on Fly.io (https://tv-mvp-test.fly.dev)
- **Frontend**: ⏳ Ready for development (needs Node.js v18.20.8)
- **Mobile**: ⏳ Ready for development (needs Node.js v18.20.8)
- **Security**: ✅ Secrets, CORS, tenant validation, rate limiting implemented

### **Recent Major Implementations**
1. **Secrets & Environment Hygiene** - All hardcoded secrets removed
2. **CORS + Tenant Context** - Environment-driven CORS, JWT validation
3. **API Rate Limiting** - Per-user/tenant limits with Redis
4. **Webhook Idempotency** - Database-backed duplicate prevention ✅ COMPLETED
5. **Observability Core** - Structured logging, tracing, metrics ✅ COMPLETED
6. **Production Deployment** - Redis, Celery workers, health monitoring ✅ COMPLETED
7. **Real-Time Transport** - WebSocket endpoint, event bus, <1s latency ✅ COMPLETED
8. **Foundations Verification Pack** - Comprehensive testing suite ✅ COMPLETED

### **Quick Health Check**
```bash
# Check backend status
curl https://tv-mvp-test.fly.dev/health

# Check Node.js version (should be v18.20.8)
node --version

# Check if environment is set up
ls -la ottoai-backend/services/dashboard/.env.example
ls -la ottoai-frontend/.env
ls -la ottoai-mobile/.env
```

### **Immediate Next Steps**
1. **Deploy Production Infrastructure**: Provision Redis and deploy with process groups
2. **Validate Infrastructure**: Run validation scripts against production deployment
3. **Test Real-Time Features**: Verify WebSocket connectivity and event delivery
4. **Run Foundations Verification**: Execute comprehensive testing suite
5. **Fix Node.js**: `nvm use 18.20.8` in all directories
6. **Frontend Integration**: Connect to real-time WebSocket endpoint
7. **Mobile Integration**: Implement WebSocket client for real-time updates
8. **AI/ML Infrastructure**: Begin building core differentiating features

### **Key Configuration Files**
- `ottoai-backend/services/dashboard/app/config.py` - Centralized config
- `ottoai-backend/services/dashboard/.env.example` - Environment template
- `ottoai-backend/services/dashboard/README.md` - Backend setup

### **Security Status**
- ✅ No hardcoded secrets in code
- ✅ CORS properly configured
- ✅ Tenant isolation enforced
- ✅ Rate limiting implemented
- ✅ Secret scanning CI in place

### **Development Workflow**
1. **Backend**: Already deployed, use for development
2. **Frontend**: Local development → connects to deployed backend
3. **Mobile**: Local development → connects to deployed backend
4. **Testing**: Comprehensive test suites available

### **Common Commands**
```bash
# Backend
cd ottoai-backend/services/dashboard
uvicorn app.main:app --reload

# Frontend
cd ottoai-frontend
npm run dev

# Mobile
cd ottoai-mobile
npx expo start --tunnel

# Tests
python -m pytest tests/ -v
```

### **Environment Variables Needed**
See `.env.example` files in each repository for complete list.
Key variables: `CLERK_SECRET_KEY`, `DATABASE_URL`, `REDIS_URL`, `ALLOWED_ORIGINS`, `LOG_LEVEL`, `OBS_REDACT_PII`

### **Architecture Overview**
- **Multi-tenant SaaS** for home services sales intelligence
- **FastAPI backend** with PostgreSQL and Redis
- **Nuxt 3 frontend** with shadcn/ui
- **Expo React Native mobile** app
- **Clerk authentication** with organization context
- **Comprehensive security** with rate limiting and tenant isolation
- **Enterprise observability** with structured logging, tracing, and metrics
- **Real-time transport** with WebSocket endpoint and Redis pub/sub event bus
- **Production deployment** with Fly.io process groups and health monitoring
- **Foundations verification** with comprehensive testing and validation suite
