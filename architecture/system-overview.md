# System Overview

## TrueView Platform Architecture

The TrueView platform is an end-to-end sales intelligence platform designed for home services companies. It consists of three main components that work together to capture, analyze, and optimize sales processes.

## 🏗️ Component Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │    Mobile       │
│   (Nuxt 3)      │    │   (FastAPI)     │    │ (React Native)  │
│                 │    │                 │    │                 │
│ • Dashboard     │◄──►│ • API Endpoints │◄──►│ • Field App     │
│ • Analytics     │    │ • Database      │    │ • Location      │
│ • Management    │    │ • Auth (Clerk)  │    │ • Recording     │
│ • Auth (Clerk)  │    │ • Integrations  │    │ • Auth (Clerk)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   External      │
                    │   Services      │
                    │                 │
                    │ • CallRail      │
                    │ • Twilio        │
                    │ • OpenAI        │
                    │ • Bland.ai      │
                    │ • Deepgram      │
                    └─────────────────┘
```

## 🔄 Data Flow

### 1. Call Capture
```
CallRail Webhook → Backend Processing → Database Storage
```

### 2. Call Analysis
```
Audio Recording → Deepgram Transcription → OpenAI Analysis → Insights Storage
```

### 3. User Interaction
```
Frontend/Mobile → Clerk Auth → Backend API → Database → Response
```

### 4. Follow-up Automation
```
Scheduled Tasks → Bland.ai API → Twilio SMS/Voice → Customer Contact
```

## 🏢 Multi-Tenant Architecture

### Tenant Isolation
- **Database Level**: All tables include `company_id` for isolation
- **API Level**: All endpoints require tenant context
- **Auth Level**: Clerk handles user-company associations

### Data Segregation
- **Companies**: Separate data per home services company
- **Users**: Users belong to specific companies
- **Calls**: Calls are isolated by company
- **Analytics**: Metrics are company-specific

## 🔐 Authentication & Authorization

### Clerk Integration
- **Frontend**: Clerk React components
- **Mobile**: Clerk Expo SDK
- **Backend**: JWT token validation

### Role-Based Access
- **Sales Managers**: Full access to dashboard and analytics
- **Sales Reps**: Limited access to their own data
- **Company Admins**: Company management and settings

## 📊 Key Features

### Current Features
- ✅ **Call Tracking** - CallRail integration with webhooks
- ✅ **Call Analysis** - AI-powered transcript analysis
- ✅ **Sales Management** - Rep and manager dashboards
- ✅ **Mobile App** - Field sales rep tools
- ✅ **Location Services** - Geofencing and tracking
- ✅ **Audio Recording** - Call recording and transcription
- ✅ **Push Notifications** - Appointment reminders
- ✅ **Multi-tenant** - Company isolation and management

### Planned MVP v1 Features
- 🔄 **AI Follow-ups** - Automated follow-up calls
- 🔄 **Otto AI** - Real-time assistant during calls
- 🔄 **Receptionist Tracker** - Live monitoring and coaching
- 🔄 **AI Coaching** - Conversation analysis and feedback
- 🔄 **AI Rehashing** - Conversation improvement suggestions

## 🚀 Deployment Architecture

### Backend (Fly.io)
- **URL**: https://tv-mvp-test.fly.dev
- **Database**: PostgreSQL with real data
- **Scaling**: Auto-scaling based on demand
- **Monitoring**: Built-in Fly.io monitoring

### Frontend (Vercel)
- **Deployment**: Automatic on git push
- **Preview**: Branch-based preview deployments
- **CDN**: Global edge network
- **Performance**: Optimized builds and caching

### Mobile (EAS Build)
- **Build**: Native iOS and Android builds
- **Distribution**: App Store and Google Play
- **Updates**: Over-the-air updates
- **Testing**: TestFlight and internal testing

## 🔌 External Integrations

### CallRail
- **Purpose**: Call tracking and webhook data
- **Integration**: Webhook endpoints for call events
- **Data**: Call recordings, caller info, call routing

### Twilio
- **Purpose**: SMS and voice communications
- **Features**: A2P/10DLC registration, call recording
- **Integration**: API calls for outbound communications

### OpenAI
- **Purpose**: AI transcript analysis
- **Features**: Conversation analysis, sentiment analysis
- **Integration**: API calls for text analysis

### Bland.ai
- **Purpose**: AI-powered follow-up calls
- **Features**: Automated phone calls, conversation AI
- **Integration**: API calls for call scheduling

### Deepgram
- **Purpose**: Speech-to-text transcription
- **Features**: Real-time transcription, call analysis
- **Integration**: Audio processing and analysis

## 📈 Scalability Considerations

### Database
- **Indexing**: Proper indexes on frequently queried columns
- **Partitioning**: Consider table partitioning for large datasets
- **Read Replicas**: For read-heavy operations

### API
- **Rate Limiting**: Prevent abuse and ensure fair usage
- **Caching**: Redis for frequently accessed data
- **Load Balancing**: Distribute traffic across instances

### Mobile
- **Offline Support**: Local data caching for offline use
- **Background Sync**: Sync data when connection available
- **Push Notifications**: Real-time updates and reminders

## 🔒 Security Considerations

### Data Protection
- **Encryption**: Data encrypted in transit and at rest
- **Secrets Management**: Environment variables for all secrets
- **Access Control**: Role-based permissions

### Compliance
- **TCPA Compliance**: Call consent and opt-out handling
- **Data Privacy**: GDPR and CCPA considerations
- **Audit Logging**: Track all data access and modifications

## 🎯 Performance Targets

### API Response Times
- **Dashboard Load**: < 2 seconds
- **Call Analysis**: < 30 seconds
- **Real-time Updates**: < 1 second

### Mobile Performance
- **App Launch**: < 3 seconds
- **Offline Sync**: < 10 seconds
- **Location Updates**: < 5 seconds

### Frontend Performance
- **Page Load**: < 3 seconds
- **Navigation**: < 1 second
- **Data Refresh**: < 2 seconds
