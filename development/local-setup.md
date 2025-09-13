# Local Development Setup

## Prerequisites

### Required Software
- **Node.js**: v18.20.8 (required for all services)
- **Python**: 3.11+ (for backend)
- **Git**: Latest version
- **Expo CLI**: `npm install -g @expo/cli` (for mobile)

### Recommended Tools
- **VS Code**: With extensions for Vue, React Native, Python
- **Postman**: For API testing
- **GitHub Desktop**: For git management (optional)

## 🚀 Quick Start

### 1. Create Development Workspace
```bash
# Create workspace directory
mkdir ~/ottoai-workspace
cd ~/ottoai-workspace

# Clone all repositories
git clone https://github.com/tusharfilia/ottoai-backend.git
git clone https://github.com/tusharfilia/ottoai-frontend.git
git clone https://github.com/tusharfilia/ottoai-mobile.git
git clone https://github.com/tusharfilia/ottoai-docs.git

# Your workspace structure:
ottoai-workspace/
├── ottoai-backend/
├── ottoai-frontend/
├── ottoai-mobile/
└── ottoai-docs/
```

### 2. Set Node.js Version
```bash
# Install nvm if not already installed
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Use Node.js v18.20.8
nvm install 18.20.8
nvm use 18.20.8
```

## 🔧 Backend Setup

### Environment Setup
```bash
cd ~/ottoai-workspace/ottoai-backend/services/dashboard

# Create virtual environment
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment template
cp env.template .env

# Edit .env with your actual values
# Note: Backend is already deployed on Fly.io with real data
```

### Environment Variables
```env
# Database (use deployed database)
DATABASE_URL=postgresql://user:password@localhost:5432/truview

# Clerk Authentication
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key

# External Services
OPENAI_API_KEY=your_openai_api_key
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_FROM_NUMBER=your_twilio_phone_number
CALLRAIL_API_KEY=your_callrail_api_key
BLAND_API_KEY=your_bland_api_key
```

### Run Backend
```bash
# Start development server
uvicorn app.main:app --reload

# API will be available at http://localhost:8000
# Documentation at http://localhost:8000/docs
```

## 🖥️ Frontend Setup

### Environment Setup
```bash
cd ~/ottoai-workspace/ottoai-frontend

# Install dependencies
npm install

# Copy environment template
cp env.template .env

# Edit .env with your values
```

### Environment Variables
```env
# Backend API URL (use deployed backend)
NUXT_PUBLIC_API_URL=https://tv-mvp-test.fly.dev

# Clerk Authentication
NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

### Run Frontend
```bash
# Start development server
npm run dev

# App will be available at http://localhost:3000
```

## 📱 Mobile Setup

### Environment Setup
```bash
cd ~/ottoai-workspace/ottoai-mobile

# Install dependencies
npm install

# Copy environment template
cp env.template .env

# Edit .env with your values
```

### Environment Variables
```env
# Backend API URL (use deployed backend)
EXPO_PUBLIC_API_URL=https://tv-mvp-test.fly.dev

# Clerk Authentication
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

### Run Mobile App
```bash
# Start development server
npx expo start

# Scan QR code with Expo Go app on your device
# Or press 'i' for iOS simulator
# Or press 'a' for Android emulator
```

## 🔑 Clerk Authentication Setup

### Get Clerk Keys
1. Go to [Clerk Dashboard](https://dashboard.clerk.com)
2. Select your project: `elegant-bluebird-22`
3. Get your publishable key and secret key

### Configure All Services
Use the same Clerk keys across all three services:
- **Frontend**: `NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- **Mobile**: `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`
- **Backend**: `CLERK_SECRET_KEY`

## 🧪 Testing the Setup

### 1. Check Backend Health
```bash
curl https://tv-mvp-test.fly.dev/health
# Should return: {"status": "healthy"}
```

### 2. Check Frontend
```bash
# Visit http://localhost:3000
# Should show the TrueView dashboard
```

### 3. Check Mobile
```bash
# Open Expo Go app
# Scan QR code from expo start
# Should show the TrueView mobile app
```

### 4. Test Authentication
- Sign in to frontend with Clerk
- Sign in to mobile app with same account
- Verify you can see the same data in both

## 🔄 Development Workflow

### Making Changes
1. **Backend Changes**: Edit code in `ottoai-backend/`
2. **Frontend Changes**: Edit code in `ottoai-frontend/`
3. **Mobile Changes**: Edit code in `ottoai-mobile/`
4. **Documentation**: Update `ottoai-docs/`

### Cross-Service Development
When making changes that affect multiple services:

1. **Update Backend API** (if needed)
2. **Update Frontend** to use new API
3. **Update Mobile** to use new API
4. **Update Documentation** with changes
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

## 🚨 Troubleshooting

### Common Issues

#### Node.js Version Issues
```bash
# Make sure you're using Node v18.20.8
node --version  # Should show v18.20.8
nvm use 18.20.8  # Switch to correct version
```

#### Frontend Not Loading
```bash
# Clear Nuxt cache
rm -rf .nuxt
npm run dev
```

#### Mobile App Not Loading
```bash
# Clear Expo cache
npx expo start --clear
```

#### Backend Connection Issues
```bash
# Check if backend is running
curl https://tv-mvp-test.fly.dev/health

# If using local backend, check if it's running
curl http://localhost:8000/health
```

#### Authentication Issues
- Verify Clerk keys are correct in all `.env` files
- Check that you're using the same Clerk project across all services
- Clear browser cache and try again

### Getting Help
1. Check the documentation in `ottoai-docs/`
2. Review the README files in each repository
3. Check the API documentation at `/docs` when running backend locally
4. Create an issue in the appropriate repository

## 📚 Next Steps

1. **Read the Architecture Overview** - Understand how all components work together
2. **Explore the API** - Check out the backend API documentation
3. **Review the Database Schema** - Understand the data model
4. **Start Building Features** - Begin with small changes and test across all services

## 🔗 Related Documentation

- [System Architecture](../architecture/system-overview.md)
- [API Contracts](../api-contracts/)
- [Database Schema](../database/schema.md)
- [Authentication Flow](../architecture/authentication.md)
- [Deployment Guides](../deployment/)
