# OttoAI Documentation

**Shared documentation and contracts for the TrueView platform**

This repository contains comprehensive documentation, API contracts, architecture diagrams, and development guides for the OttoAI TrueView platform.

## 📚 Documentation Structure

```
ottoai-docs/
├── README.md                    # This file
├── architecture/                # System architecture
├── api-contracts/              # API specifications
├── database/                   # Database schema and migrations
├── integrations/               # External service integrations
├── deployment/                 # Deployment guides
├── development/                # Development setup and guides
└── audit-reports/              # Security and audit reports
```

## 🏗️ Platform Architecture

The TrueView platform consists of three main components:

### Backend (ottoai-backend)
- **Repository:** [ottoai-backend](https://github.com/tusharfilia/ottoai-backend)
- **Framework:** FastAPI with PostgreSQL
- **Deployment:** Fly.io (https://tv-mvp-test.fly.dev)
- **Features:** 131+ API endpoints, multi-tenant architecture

### Frontend (ottoai-frontend)
- **Repository:** [ottoai-frontend](https://github.com/tusharfilia/ottoai-frontend)
- **Framework:** Nuxt 3 with Vue 3
- **Deployment:** Vercel (recommended)
- **Features:** Dashboard, analytics, management interfaces

### Mobile (ottoai-mobile)
- **Repository:** [ottoai-mobile](https://github.com/tusharfilia/ottoai-mobile)
- **Framework:** Expo React Native
- **Deployment:** EAS Build
- **Features:** Field app, location services, audio recording

## 🔗 Quick Links

### Development Setup
- [Local Development Setup](./development/local-setup.md)
- [Environment Configuration](./development/environment.md)
- [API Development](./development/api-development.md)

### Architecture
- [System Overview](./architecture/system-overview.md)
- [Data Flow](./architecture/data-flow.md)
- [Authentication Flow](./architecture/authentication.md)

### API Documentation
- [OpenAPI Specification](./api-contracts/openapi.json)
- [Frontend API Client](./api-contracts/frontend-api-client.ts)
- [Mobile API Client](./api-contracts/mobile-api-client.ts)

### Database
- [Schema Documentation](./database/schema.md)
- [Migration History](./database/migrations/)
- [Multi-tenancy](./database/multi-tenancy.md)

### Integrations
- [Clerk Authentication](./integrations/clerk-auth.md)
- [CallRail Integration](./integrations/callrail.md)
- [Twilio Communications](./integrations/twilio.md)
- [OpenAI Analysis](./integrations/openai.md)

### Deployment
- [Backend Deployment (Fly.io)](./deployment/backend.md)
- [Frontend Deployment (Vercel)](./deployment/frontend.md)
- [Mobile Deployment (EAS)](./deployment/mobile.md)

## 🚀 Getting Started

1. **Read the Architecture Overview** - Start with [System Overview](./architecture/system-overview.md)
2. **Set up Development Environment** - Follow [Local Setup Guide](./development/local-setup.md)
3. **Configure Environment Variables** - See [Environment Configuration](./development/environment.md)
4. **Start Development** - Use the quick start commands in each repository

## 🔧 Development Workflow

### Cross-Repository Development
When working across multiple repositories:

1. **Clone all repositories** into a workspace directory
2. **Reference shared documentation** in this repo
3. **Update API contracts** when making backend changes
4. **Test across all platforms** (backend, frontend, mobile)

### Workspace Setup
```bash
# Create development workspace
mkdir ~/ottoai-workspace
cd ~/ottoai-workspace

# Clone all repositories
git clone https://github.com/tusharfilia/ottoai-backend.git
git clone https://github.com/tusharfilia/ottoai-frontend.git
git clone https://github.com/tusharfilia/ottoai-mobile.git
git clone https://github.com/tusharfilia/ottoai-docs.git
```

## 📋 Contributing

1. **Update documentation** when making changes
2. **Keep API contracts** in sync with implementations
3. **Document new features** and integrations
4. **Update architecture diagrams** when needed

## 📄 License

[Add your license here]

---

**Note:** This documentation is maintained alongside the OttoAI platform repositories. Always refer to the latest version for accurate information.
