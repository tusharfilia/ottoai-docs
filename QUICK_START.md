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
4. **Webhook Idempotency** - Database-backed duplicate prevention (IN PROGRESS)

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
1. **Run Database Migration**: Apply idempotency_keys table migration
2. **Set up Celery Worker**: Deploy Celery worker for cleanup tasks
3. **Test Webhook Idempotency**: Verify all webhook handlers work correctly
4. **Fix Node.js**: `nvm use 18.20.8` in all directories
5. **Set up Redis**: For rate limiting functionality
6. **Start Development**: Frontend and mobile can connect to deployed backend
7. **Run Tests**: Verify all implementations work correctly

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
