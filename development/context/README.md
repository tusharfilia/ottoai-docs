# OttoAI Development Workspace

**Complete development environment for the TrueView platform**

This workspace contains all four repositories needed for full-stack development of the OttoAI TrueView platform.

## 📁 Workspace Structure

```
ottoai-workspace/
├── ottoai-backend/     # FastAPI backend (Fly.io deployment)
├── ottoai-frontend/    # Nuxt 3 frontend (Vercel deployment)
├── ottoai-mobile/      # Expo React Native (EAS Build deployment)
├── ottoai-docs/        # Shared documentation and contracts
└── README.md          # This file
```

## 🚀 Quick Start

### 1. Set Node.js Version
```bash
# Use Node.js v18.20.8 (required for all services)
nvm use 18.20.8
```

### 2. Start Backend (Already Deployed)
```bash
# Backend is deployed on Fly.io
curl https://tv-mvp-test.fly.dev/health
# Should return: {"status": "healthy"}
```

### 3. Start Frontend
```bash
cd ottoai-frontend
npm install
cp env.template .env
# Edit .env with your Clerk keys
npm run dev
# Available at: http://localhost:3000
```

### 4. Start Mobile App
```bash
cd ottoai-mobile
npm install
cp env.template .env
# Edit .env with your Clerk keys
npx expo start
# Scan QR code with Expo Go app
```

## 🔧 Environment Configuration

### Backend Environment
The backend is already deployed on Fly.io with real data. For local development:
```bash
cd ottoai-backend/services/dashboard
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp env.template .env
# Edit .env with your actual values
uvicorn app.main:app --reload
```

### Frontend Environment
```bash
cd ottoai-frontend
cp env.template .env
# Add to .env:
# NUXT_PUBLIC_API_URL=https://tv-mvp-test.fly.dev
# NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_key
```

### Mobile Environment
```bash
cd ottoai-mobile
cp env.template .env
# Add to .env:
# EXPO_PUBLIC_API_URL=https://tv-mvp-test.fly.dev
# EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_key
```

## 🔑 Clerk Authentication Setup

### Get Your Clerk Keys
1. Go to [Clerk Dashboard](https://dashboard.clerk.com)
2. Select project: `elegant-bluebird-22`
3. Get your publishable key and secret key

### Configure All Services
Use the same Clerk keys across all three services:
- **Frontend**: `NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- **Mobile**: `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`
- **Backend**: `CLERK_SECRET_KEY`

## 🧪 Testing the Setup

### 1. Check Backend
```bash
curl https://tv-mvp-test.fly.dev/health
# Should return: {"status": "healthy"}
```

### 2. Check Frontend
```bash
# Visit http://localhost:3000
# Should show TrueView dashboard
```

### 3. Check Mobile
```bash
# Open Expo Go app
# Scan QR code from expo start
# Should show TrueView mobile app
```

### 4. Test Authentication
- Sign in to frontend with Clerk
- Sign in to mobile app with same account
- Verify you can see the same data in both

## 🔄 Development Workflow

### Cross-Repository Development
When making changes that affect multiple services:

1. **Update Backend API** (if needed)
2. **Update Frontend** to use new API
3. **Update Mobile** to use new API
4. **Update Documentation** in ottoai-docs
5. **Test across all services**

### Git Workflow
```bash
# Create feature branch across all repos
cd ottoai-backend && git checkout -b feature/new-feature
cd ottoai-frontend && git checkout -b feature/new-feature
cd ottoai-mobile && git checkout -b feature/new-feature

# Make changes, commit, and push each repo
# Create pull requests for each repo
```

## 📚 Documentation

### Key Documentation Files
- **System Architecture**: `ottoai-docs/architecture/system-overview.md`
- **Local Setup**: `ottoai-docs/development/local-setup.md`
- **API Contracts**: `ottoai-docs/api-contracts/openapi.json`
- **Database Schema**: `ottoai-docs/database/schema.md`
- **Security Audit**: `ottoai-docs/audit-reports/`

### Repository READMEs
- **Backend**: `ottoai-backend/README.md`
- **Frontend**: `ottoai-frontend/README.md`
- **Mobile**: `ottoai-mobile/README.md`
- **Documentation**: `ottoai-docs/README.md`

## 🚀 Deployment

### Backend (Fly.io)
- **URL**: https://tv-mvp-test.fly.dev
- **Status**: ✅ Already deployed
- **Database**: PostgreSQL with real data

### Frontend (Vercel)
- **Repository**: https://github.com/tusharfilia/ottoai-frontend
- **Deployment**: Connect to Vercel for auto-deployments
- **Environment**: Set `NUXT_PUBLIC_API_URL` and `NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY`

### Mobile (EAS Build)
- **Repository**: https://github.com/tusharfilia/ottoai-mobile
- **Deployment**: Use EAS CLI for builds
- **Environment**: Set `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`

## 🔗 Repository Links

- **Backend**: https://github.com/tusharfilia/ottoai-backend
- **Frontend**: https://github.com/tusharfilia/ottoai-frontend
- **Mobile**: https://github.com/tusharfilia/ottoai-mobile
- **Documentation**: https://github.com/tusharfilia/ottoai-docs

## 🚨 Troubleshooting

### Common Issues

#### Node.js Version
```bash
# Make sure you're using Node v18.20.8
node --version  # Should show v18.20.8
nvm use 18.20.8  # Switch to correct version
```

#### Frontend Not Loading
```bash
cd ottoai-frontend
rm -rf .nuxt
npm run dev
```

#### Mobile App Not Loading
```bash
cd ottoai-mobile
npx expo start --clear
```

#### Authentication Issues
- Verify Clerk keys are correct in all `.env` files
- Check that you're using the same Clerk project across all services
- Clear browser cache and try again

## 🎯 Next Steps

1. **Set up environment variables** in all services
2. **Test the complete setup** across all platforms
3. **Start building features** with cross-repository development
4. **Deploy frontend to Vercel** for production
5. **Deploy mobile with EAS Build** for app stores

## 📞 Support

- **Documentation**: Check `ottoai-docs/` for comprehensive guides
- **Issues**: Create issues in the appropriate repository
- **Development**: Follow the cross-repository development workflow

---

**Happy coding! 🚀**

