# Otto Backend API - Complete Documentation Guide

**Version**: 1.0  
**Last Updated**: October 10, 2025  
**For**: Outsourced Frontend Development Team  
**Maintainer**: Otto Backend Team

---

## 📋 Quick Links

| Resource | Location | Purpose |
|----------|----------|---------|
| **Interactive Docs** | http://localhost:8000/docs | Try API endpoints in browser |
| **Pretty Docs** | http://localhost:8000/redoc | Beautiful API reference |
| **OpenAPI Spec** | http://localhost:8000/openapi.json | Machine-readable API spec |
| **Postman Collection** | `Otto_Backend_API.postman_collection.json` | Pre-configured API requests |
| **Postman Environments** | `Otto_Environments.postman_environment.json` | Local/Staging/Prod configs |
| **Integration Guide** | `FRONTEND_API_INTEGRATION_GUIDE.md` | Frontend integration steps |

---

## 🚀 Getting Started (5 Minutes)

### Step 1: Import Postman Collection

```bash
# 1. Open Postman Desktop App
# 2. Click "Import" button
# 3. Select file: Otto_Backend_API.postman_collection.json
# 4. Select file: Otto_Environments.postman_environment.json
```

### Step 2: Configure Environment

```bash
# In Postman:
# 1. Select "Local Development" environment (top right dropdown)
# 2. Click eye icon → Edit
# 3. Update JWT_TOKEN with your Clerk token
# 4. Update COMPANY_ID with your test company ID
```

### Step 3: Test Authentication

```bash
# In Postman:
# 1. Open "Health & System" → "Health Check"
# 2. Click "Send" (should return 200 OK)
# 3. Open "Companies" → "Get Company Details"
# 4. Click "Send" (should return your company data)
```

**If step 3 works, you're ready to integrate!**

---

## 🔐 Authentication Flow

### How Authentication Works

```
┌─────────────┐
│  Frontend   │
│  (Nuxt/React)│
└──────┬──────┘
       │
       │ 1. User clicks "Login"
       ▼
┌─────────────┐
│   Clerk     │ ← Frontend redirects to Clerk
│ (Auth Provider) │
└──────┬──────┘
       │
       │ 2. User enters credentials
       │ 3. Clerk verifies user
       ▼
┌─────────────┐
│  Frontend   │ ← Clerk returns JWT token
└──────┬──────┘
       │
       │ 4. Store token (localStorage/cookie)
       │ 5. Include token in ALL API requests
       ▼
┌─────────────┐
│ Otto Backend│ ← Backend validates JWT
└─────────────┘
```

### JWT Token Contents

```json
{
  "sub": "user_2a1b3c4d5e6f",         // User ID
  "org_id": "org_2x3y4z5a6b",         // Company ID (tenant_id)
  "org_role": "admin",                 // Clerk role
  "email": "john@roofco.com",
  "exp": 1728567890                    // Expiration (Unix timestamp)
}
```

**Important**: Backend middleware automatically extracts `tenant_id` from `org_id`. Frontend doesn't need to send tenant_id manually!

### How to Include Token

**Every API request** (except `/health` and `/webhooks/*`) must include:

```http
Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Frontend Examples**:

```javascript
// Nuxt 3 (using $fetch)
const response = await $fetch('/company/org_123', {
  baseURL: 'http://localhost:8000',
  headers: {
    Authorization: `Bearer ${token}`
  }
});

// React (using fetch)
const response = await fetch('http://localhost:8000/company/org_123', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

// Axios
const response = await axios.get('/company/org_123', {
  baseURL: 'http://localhost:8000',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

### Token Refresh

- **Access tokens expire**: 1 hour
- **Refresh tokens expire**: 30 days
- **Frontend should**: Auto-refresh tokens when they're about to expire
- **Clerk handles**: Token refresh automatically (check Clerk docs)

---

## 🏢 Multi-Tenancy (Automatic!)

### How Tenant Scoping Works

**You don't need to do anything!** Backend handles it automatically:

```
Frontend → JWT token → Backend middleware → Extracts tenant_id → Auto-filters all queries
```

### What This Means

**❌ Don't do this**:
```javascript
// WRONG - Don't send tenant_id manually
const response = await $fetch('/calls', {
  body: {
    tenant_id: 'org_123',  // ❌ Not needed!
    limit: 50
  }
});
```

**✅ Do this**:
```javascript
// CORRECT - Just send JWT token
const response = await $fetch('/calls', {
  headers: {
    Authorization: `Bearer ${token}`  // ✅ Backend extracts tenant_id from this
  },
  params: {
    limit: 50
  }
});
```

### Multi-Tenant Guarantee

- ✅ Users can **ONLY** access their own company's data
- ✅ Cross-tenant data leakage is **IMPOSSIBLE**
- ✅ All database queries auto-filtered by `company_id`
- ✅ Middleware validates `org_id` from JWT matches database records

---

## 🔒 Role-Based Access Control (RBAC)

### The 3 Roles

| Role | Who | Access Level | Products |
|------|-----|--------------|----------|
| **leadership** | Owners, Executives | Company-wide, full admin | Executive Web/Mobile |
| **csr** | Receptionists | Own stats + company leads | Receptionist Web |
| **rep** | Sales Reps | Own data + Feed | Sales Rep Mobile |

### RBAC Rules by Endpoint

| Endpoint | leadership | csr | rep | Notes |
|----------|------------|-----|-----|-------|
| `POST /company/` | ✅ | ❌ | ❌ | Create company |
| `PUT /company/{id}` | ✅ | ❌ | ❌ | Update company |
| `GET /company/{id}` | ✅ | ✅ | ✅ | View company |
| `POST /user/` | ✅ | ❌ | ❌ | Create user |
| `GET /user/{id}` | ✅ | ✅ | ✅* | *Reps see own only |
| `GET /calls` | ✅ | ✅ | ✅* | *Reps see own only |
| `POST /add-call` | ✅ | ✅ | ❌ | CSRs book appointments |
| `POST /rag/query` | ✅ | ✅ | ✅ | Ask Otto (all roles) |
| `POST /calls/{id}/analyze` | ✅ | ✅ | ✅* | *Reps analyze own calls |
| `POST /followups/draft` | ✅ | ✅ | ✅* | *Reps draft for own leads |
| `POST /clone/train` | ✅ | ❌ | ✅* | *Reps train own clone |

### Frontend RBAC Implementation

**Store user role from JWT**:

```javascript
// After Clerk login
const { getToken } = useAuth();
const token = await getToken();

// Decode JWT (use jwt-decode library)
import jwtDecode from 'jwt-decode';
const decoded = jwtDecode(token);

// Map Clerk role to Otto role
const clerkRole = decoded.org_role;
let ottoRole;

if (['admin', 'org:admin', 'exec', 'manager'].includes(clerkRole)) {
  ottoRole = 'leadership';
} else if (clerkRole === 'csr') {
  ottoRole = 'csr';
} else {
  ottoRole = 'rep';  // Default
}

// Store in state/store
useState('userRole', () => ottoRole);
```

**Show/hide UI based on role**:

```vue
<!-- Nuxt 3 Example -->
<template>
  <div>
    <!-- Only show to leadership -->
    <button v-if="userRole === 'leadership'" @click="createCompany">
      Create Company
    </button>
    
    <!-- Show to leadership and CSR -->
    <button v-if="['leadership', 'csr'].includes(userRole)" @click="addCall">
      Add Call
    </button>
    
    <!-- Show to all roles -->
    <button @click="askOtto">
      Ask Otto
    </button>
  </div>
</template>

<script setup>
const userRole = useState('userRole');
</script>
```

**Note**: Even if you hide UI, backend still enforces RBAC. Always call the API - backend will return 403 if unauthorized.

---

## ❌ Error Handling

### Standard Error Format

All errors follow this structure:

```json
{
  "detail": "Human-readable error message"
}
```

### HTTP Status Codes

| Code | Meaning | What to Do |
|------|---------|------------|
| **200** | Success | Display data |
| **400** | Bad Request | Check request format, show error to user |
| **401** | Unauthorized | Token missing/invalid - redirect to login |
| **403** | Forbidden | User lacks permission - show "Access Denied" |
| **404** | Not Found | Resource doesn't exist - show "Not Found" |
| **422** | Validation Error | Invalid input - highlight fields with errors |
| **429** | Rate Limited | Too many requests - show "Try again later" |
| **500** | Server Error | Backend issue - show "Something went wrong" |

### Error Handling Examples

```javascript
// Nuxt 3
try {
  const data = await $fetch('/company/org_123', {
    headers: { Authorization: `Bearer ${token}` }
  });
  // Success - use data
} catch (error) {
  if (error.statusCode === 401) {
    // Redirect to login
    await navigateTo('/login');
  } else if (error.statusCode === 403) {
    // Show access denied message
    showToast('Access denied. You don't have permission.');
  } else if (error.statusCode === 404) {
    // Show not found
    showToast('Company not found.');
  } else if (error.statusCode === 429) {
    // Rate limited
    showToast('Too many requests. Please try again in a minute.');
  } else {
    // Generic error
    showToast(`Error: ${error.data?.detail || 'Something went wrong'}`);
  }
}
```

### Common Error Examples

**401 Unauthorized**:
```json
{
  "detail": "Could not validate credentials"
}
```
**What it means**: JWT token missing or invalid  
**Fix**: Check token exists and is valid, redirect to login

---

**403 Forbidden**:
```json
{
  "detail": "Access denied. Only leadership can create companies."
}
```
**What it means**: User's role doesn't have permission  
**Fix**: Show "Access Denied" message, hide this feature for this role

---

**404 Not Found**:
```json
{
  "detail": "Company not found"
}
```
**What it means**: Resource doesn't exist (or user doesn't have access)  
**Fix**: Show "Not Found" message, check ID is correct

---

**422 Validation Error**:
```json
{
  "detail": [
    {
      "loc": ["body", "phone_number"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```
**What it means**: Request format is invalid  
**Fix**: Check request body, highlight missing/invalid fields

---

**429 Rate Limited**:
```json
{
  "detail": "Rate limit exceeded. Try again in 60 seconds."
}
```
**What it means**: Too many requests from this user  
**Fix**: Wait, then retry (implement exponential backoff)

---

## 📊 Rate Limits

### Current Limits

| Endpoint Type | Limit | Window |
|---------------|-------|--------|
| Authentication | 10 requests | per minute |
| Standard APIs | 100 requests | per minute |
| Ask Otto | 30 queries | per minute |
| Webhooks | Unlimited | (trusted sources) |

### Rate Limit Headers

Every response includes:

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1696889400
```

### Frontend Implementation

```javascript
// Check rate limit before request
async function makeRequest(url, options) {
  const response = await $fetch(url, options);
  
  // Store rate limit info
  const remaining = response.headers.get('X-RateLimit-Remaining');
  const reset = response.headers.get('X-RateLimit-Reset');
  
  // Warn user if approaching limit
  if (remaining < 10) {
    console.warn(`Rate limit: ${remaining} requests remaining`);
  }
  
  return response;
}

// Handle 429 with exponential backoff
async function fetchWithRetry(url, options, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await $fetch(url, options);
    } catch (error) {
      if (error.statusCode === 429 && i < maxRetries - 1) {
        // Exponential backoff: 1s, 2s, 4s
        const delay = Math.pow(2, i) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        throw error;
      }
    }
  }
}
```

---

## 🔄 Common Workflows

### Workflow 1: User Login

```
1. User clicks "Login" button
   ↓
2. Frontend redirects to Clerk
   ↓
3. User enters credentials in Clerk
   ↓
4. Clerk validates & returns JWT token
   ↓
5. Frontend stores token:
   localStorage.setItem('auth_token', token);
   ↓
6. Frontend fetches user profile:
   GET /user/{user_id} (with token)
   ↓
7. Store user data in state/store
   ↓
8. Redirect to dashboard
```

**Frontend Code**:

```javascript
// Nuxt 3
const { signIn, getToken } = useAuth();  // Clerk composable

// Login button click
const handleLogin = async () => {
  // Clerk handles UI
  await signIn();
  
  // After success, get token
  const token = await getToken();
  
  // Store token
  localStorage.setItem('auth_token', token);
  
  // Decode to get user info
  const decoded = jwtDecode(token);
  const userId = decoded.sub;
  const companyId = decoded.org_id;
  
  // Fetch user profile
  const user = await $fetch(`/user/${userId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  
  // Store in state
  useState('currentUser', () => user);
  useState('userRole', () => mapClerkRole(decoded.org_role));
  
  // Redirect to dashboard
  await navigateTo('/dashboard');
};
```

---

### Workflow 2: CSR Books Appointment

```
1. CSR receives inbound call
   ↓
2. CSR qualifies lead (fills form in UI)
   ↓
3. CSR selects available rep from dropdown
   ↓
4. CSR clicks "Book Appointment"
   ↓
5. Frontend calls:
   POST /add-call
   {
     "phone": "+1-555-123-4567",
     "customer_name": "Jane Doe",
     "address": "123 Oak St",
     "assigned_rep_id": "rep_001",
     "notes": "Interested in roof replacement"
   }
   ↓
6. Backend creates call record
   ↓
7. Backend assigns to rep
   ↓
8. Rep gets notification (via WebSocket or polling)
   ↓
9. Frontend shows success message
```

**Frontend Code**:

```javascript
// Nuxt 3
const bookAppointment = async (formData) => {
  try {
    const token = localStorage.getItem('auth_token');
    
    const response = await $fetch('/add-call', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: {
        phone: formData.phone,
        customer_name: formData.customerName,
        address: formData.address,
        assigned_rep_id: formData.selectedRep,
        notes: formData.notes,
        status: 'qualified'  // CSR qualified this lead
      }
    });
    
    // Show success
    showToast('Appointment booked successfully!');
    
    // Refresh call list
    await refreshCalls();
    
    // Clear form
    resetForm();
    
  } catch (error) {
    showToast(`Error: ${error.data?.detail || 'Failed to book appointment'}`);
  }
};
```

---

### Workflow 3: Rep Records Appointment

```
1. Rep arrives at customer home
   ↓
2. Rep opens mobile app
   ↓
3. Rep taps "Start Recording"
   ↓
4. Frontend calls:
   POST /recordings/start
   { "call_id": 12345 }
   ↓
5. Backend creates recording session
   ↓
6. Rep conducts appointment (audio recorded locally)
   ↓
7. Rep taps "Stop Recording"
   ↓
8. Frontend uploads audio file to S3
   ↓
9. Frontend calls:
   POST /recordings/complete
   { "call_id": 12345, "audio_url": "s3://..." }
   ↓
10. Backend triggers UWC analysis (async)
    ↓
11. UWC sends results via webhook
    ↓
12. Backend stores analysis
    ↓
13. Rep sees AI summary in app
```

**Frontend Code** (simplified):

```javascript
// React Native (Expo)
import { Audio } from 'expo-av';

const RecordingScreen = () => {
  const [recording, setRecording] = useState(null);
  const [callId, setCallId] = useState(null);
  
  // Start recording
  const startRecording = async () => {
    try {
      // Request permissions
      await Audio.requestPermissionsAsync();
      
      // Start audio recording
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
      
      // Notify backend
      const response = await fetch('/recordings/start', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ call_id: callId })
      });
      
      showToast('Recording started');
    } catch (error) {
      showToast('Failed to start recording');
    }
  };
  
  // Stop and upload
  const stopRecording = async () => {
    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      
      // Upload to S3 (use presigned URL from backend)
      const audioUrl = await uploadToS3(uri);
      
      // Notify backend
      await fetch('/recordings/complete', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          call_id: callId,
          audio_url: audioUrl,
          duration_seconds: recording._finalDurationMillis / 1000
        })
      });
      
      showToast('Recording uploaded. Analysis in progress...');
      
    } catch (error) {
      showToast('Failed to upload recording');
    }
  };
  
  return (
    <View>
      <Button
        title={recording ? 'Stop Recording' : 'Start Recording'}
        onPress={recording ? stopRecording : startRecording}
      />
    </View>
  );
};
```

---

### Workflow 4: Manager Reviews Appointment

```
1. Manager opens Executive Web App
   ↓
2. Frontend calls:
   GET /ridealongs?date=2025-10-10
   ↓
3. Backend returns today's appointments
   ↓
4. Frontend displays appointment cards
   ↓
5. Manager clicks appointment card
   ↓
6. Frontend calls:
   GET /call/{call_id}
   ↓
7. Backend returns full details:
   - Transcript
   - AI analysis (objections, coaching)
   - SOP compliance
   - Sentiment
   ↓
8. Frontend displays appointment detail view
   ↓
9. Manager clicks "Ask Otto" button
   ↓
10. Frontend calls:
    POST /rag/query
    { "query": "What did Cole do well in this appointment?" }
    ↓
11. Backend sends to UWC RAG
    ↓
12. Otto responds with insights
    ↓
13. Frontend displays Otto's answer
    ↓
14. Manager types coaching comment
    ↓
15. Frontend calls:
    POST /calls/{call_id}/comment
    { "comment": "Great job on objection handling!" }
    ↓
16. Rep gets notification
```

**Frontend Code**:

```javascript
// Nuxt 3 - Ridealongs page
const fetchRidealongs = async (date) => {
  const token = localStorage.getItem('auth_token');
  
  const appointments = await $fetch('/ridealongs', {
    params: { date: date.toISOString().split('T')[0] },
    headers: { Authorization: `Bearer ${token}` }
  });
  
  return appointments;
};

// Appointment detail modal
const fetchAppointmentDetails = async (callId) => {
  const token = localStorage.getItem('auth_token');
  
  const details = await $fetch(`/call/${callId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  
  return details;
};

// Ask Otto about this appointment
const askOtto = async (callId, question) => {
  const token = localStorage.getItem('auth_token');
  
  const answer = await $fetch('/rag/query', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: {
      query: question,
      context_scope: ['calls'],
      filters: {
        call_ids: [callId]  // Scope to this specific call
      }
    }
  });
  
  return answer;
};

// Leave coaching comment
const leaveComment = async (callId, commentText) => {
  const token = localStorage.getItem('auth_token');
  
  await $fetch(`/calls/${callId}/comment`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: {
      comment: commentText
    }
  });
  
  showToast('Comment posted!');
};
```

---

## 🧪 Testing Guide

### Manual Testing Checklist

Before going to staging, test locally:

**Authentication**:
- [ ] Login redirects to Clerk
- [ ] JWT token stored after login
- [ ] Token included in all API requests
- [ ] 401 error redirects to login

**Company Management**:
- [ ] Create company (leadership only)
- [ ] Update company details
- [ ] View company profile
- [ ] Configure CallRail API key

**User Management**:
- [ ] Create user (leadership only)
- [ ] View user profile
- [ ] Update user details
- [ ] Reps can only see their own profile

**Calls & Appointments**:
- [ ] List calls (filtered by role)
- [ ] View call details
- [ ] Add call manually (CSR feature)
- [ ] Reps only see their own calls

**Ask Otto**:
- [ ] Submit query
- [ ] View query history
- [ ] Results scoped to user's data

**Error Handling**:
- [ ] 401 → Redirect to login
- [ ] 403 → Show "Access Denied"
- [ ] 404 → Show "Not Found"
- [ ] 429 → Show rate limit message
- [ ] 500 → Show generic error

---

## 🚀 Deployment URLs

### Environments

| Environment | Backend URL | Swagger Docs | Status |
|-------------|-------------|--------------|--------|
| **Local** | http://localhost:8000 | http://localhost:8000/docs | Dev only |
| **Staging** | https://otto-backend-staging.fly.dev | https://otto-backend-staging.fly.dev/docs | Testing |
| **Production** | https://api.otto.ai | https://api.otto.ai/docs | Live |

### Switching Environments

**In Postman**:
- Select environment from dropdown (top right)
- "Local Development" → "Staging" → "Production"

**In Frontend Code**:

```javascript
// Nuxt 3 - nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:8000'
    }
  }
});

// In components
const config = useRuntimeConfig();
const BASE_URL = config.public.apiBase;

const data = await $fetch('/company/org_123', {
  baseURL: BASE_URL,
  headers: { Authorization: `Bearer ${token}` }
});
```

**Environment Variables**:

```bash
# Local (.env.local)
NUXT_PUBLIC_API_BASE=http://localhost:8000
CLERK_PUBLISHABLE_KEY=pk_test_...

# Staging (.env.staging)
NUXT_PUBLIC_API_BASE=https://otto-backend-staging.fly.dev
CLERK_PUBLISHABLE_KEY=pk_test_...

# Production (.env.production)
NUXT_PUBLIC_API_BASE=https://api.otto.ai
CLERK_PUBLISHABLE_KEY=pk_live_...
```

---

## 📚 Additional Resources

### Documentation Files

| File | Purpose |
|------|---------|
| `FRONTEND_API_INTEGRATION_GUIDE.md` | Step-by-step integration guide |
| `RBAC_SYSTEM_SPECIFICATION.md` | Complete RBAC rules and use cases |
| `PRODUCT_ROLE_MAPPING.md` | Which roles use which products |
| `Otto_Backend_API.postman_collection.json` | Postman API collection |
| `Otto_Environments.postman_environment.json` | Environment configs |

### API Endpoints Summary

**Total Endpoints**: ~50+

**By Category**:
- Companies: 7 endpoints
- Users: 5 endpoints
- Calls: 8 endpoints
- AI Features (RAG): 6 endpoints
- AI Features (Analysis): 4 endpoints
- AI Features (Follow-ups): 4 endpoints
- AI Features (Personal Clone): 3 endpoints
- Documents: 3 endpoints
- Webhooks: 3 endpoints
- Health: 1 endpoint

### Need Help?

**Backend Team Contact**:
- Slack: #otto-backend
- Email: backend@otto.ai
- Response Time: < 4 hours during business hours

**Common Issues**:
1. **401 Unauthorized**: Check JWT token is valid and not expired
2. **403 Forbidden**: Check user role has permission for this endpoint
3. **404 Not Found**: Check ID exists and user has access
4. **422 Validation Error**: Check request body matches expected format
5. **Rate Limited**: Wait 60 seconds and retry

---

## ✅ Frontend Integration Checklist

Before going live, ensure:

**Authentication**:
- [ ] Clerk integration working
- [ ] JWT token stored securely
- [ ] Token refresh implemented
- [ ] 401 redirects to login

**API Integration**:
- [ ] All API calls include Authorization header
- [ ] Error handling implemented (401, 403, 404, 429, 500)
- [ ] Rate limit tracking (optional but recommended)
- [ ] Loading states for async calls

**RBAC**:
- [ ] User role stored from JWT
- [ ] UI shows/hides based on role
- [ ] Backend enforces (don't rely on frontend only)

**Testing**:
- [ ] Tested in Local environment
- [ ] Tested in Staging environment
- [ ] All critical flows working
- [ ] Error scenarios handled gracefully

**Deployment**:
- [ ] Environment variables configured
- [ ] API base URL set per environment
- [ ] CORS configured (backend handles this)

---

## 🔄 Maintaining API Documentation

### When to Update Docs

**Update this guide when**:
- New endpoints added
- Authentication changes
- RBAC rules change
- Error formats change
- Rate limits change

### How to Update

1. **Update OpenAPI docs** (in code):
   ```python
   # Add descriptions, examples, responses to FastAPI routes
   @router.post(
       "/endpoint",
       summary="Short description",
       description="Long description with examples",
       responses={200: {...}, 400: {...}}
   )
   ```

2. **Export new OpenAPI spec**:
   ```bash
   curl http://localhost:8000/openapi.json > openapi.json
   ```

3. **Update Postman collection**:
   - Import updated OpenAPI spec into Postman
   - Add new example requests
   - Export collection JSON
   - Commit to repo

4. **Update this guide**:
   - Add new endpoints to relevant sections
   - Update examples if API format changed
   - Update error codes if changed
   - Bump version number at top

5. **Notify frontend team**:
   - Post in Slack: "API docs updated - version X.X"
   - Highlight breaking changes (if any)
   - Provide migration guide (if needed)

---

**Last Updated**: October 10, 2025  
**Version**: 1.0  
**Maintainer**: Otto Backend Team  
**Questions**: Slack #otto-backend


