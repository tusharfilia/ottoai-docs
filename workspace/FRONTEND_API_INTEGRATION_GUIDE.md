# Frontend API Integration Guide

**Project**: OttoAI Platform  
**Date**: October 9, 2025  
**Audience**: Frontend Development Team (Vendor)  
**Backend Status**: ✅ Ready for integration

---

## Overview

The Otto backend is **100% ready** for frontend integration with all AI features available through REST APIs. All endpoints work with **mock AI responses** for development, and will seamlessly switch to real AI when UWC integration is enabled (no frontend changes needed).

---

## Base URL & Authentication

### Base URL
```
Development: http://localhost:8000
Staging: https://otto-staging.fly.dev
Production: https://otto-prod.fly.dev
```

### Authentication

All API requests require Clerk JWT token:

```typescript
const headers = {
  'Authorization': `Bearer ${clerkToken}`,
  'Content-Type': 'application/json'
}
```

The backend automatically extracts:
- `tenant_id` (company) from JWT
- `user_id` from JWT
- `user_role` from JWT (exec, manager, csr, rep)

**No need to send these separately** - they're in the token.

---

## Standard Response Format

### Success Response
```typescript
interface APIResponse<T> {
  success: true
  data: T
  meta?: {
    request_id: string
    timestamp: string
    version: string
  }
  message?: string
}
```

### Error Response
```typescript
interface ErrorResponse {
  success: false
  error: string  // snake_case error type
  error_code: string  // UPPER_SNAKE_CASE code
  message: string  // Human-readable message
  details?: object
  request_id: string
}
```

### Example Handling
```typescript
async function apiCall(endpoint: string, options: RequestInit) {
  const response = await fetch(`${BASE_URL}${endpoint}`, options)
  const data = await response.json()
  
  if (data.success) {
    return data.data
  } else {
    throw new Error(data.message)  // Show to user
  }
}
```

---

## Ask Otto Feature

### Query Otto
```typescript
// POST /api/v1/rag/query
interface RAGQueryRequest {
  query: string  // Natural language question
  filters?: {
    date_range?: string
    rep_id?: string
  }
  max_results?: number  // Default: 10
}

interface RAGQueryResponse {
  query_id: string
  query: string
  answer: string
  citations: Citation[]
  confidence_score: number
  latency_ms: number
}

interface Citation {
  doc_id: string
  filename?: string
  chunk_text: string
  similarity_score: number
  call_id?: number
  timestamp?: number
}

// Usage
const result = await apiCall('/api/v1/rag/query', {
  method: 'POST',
  headers,
  body: JSON.stringify({
    query: "What are the most common objections?",
    max_results: 10
  })
})

console.log(result.answer)  // Otto's response
console.log(result.citations)  // Source documents
```

### Get Query History (Exec/Manager Only)
```typescript
// GET /api/v1/rag/queries?page=1&page_size=50

interface PaginatedResponse<T> {
  success: true
  items: T[]
  meta: {
    total: number
    page: number
    page_size: number
    total_pages: number
    has_next: boolean
    has_prev: boolean
  }
}

const history = await apiCall('/api/v1/rag/queries?page=1')
// Returns paginated list of past queries
```

### Submit Feedback
```typescript
// POST /api/v1/rag/queries/{query_id}/feedback

await apiCall(`/api/v1/rag/queries/${queryId}/feedback`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    rating: 5,  // 1-5 stars
    feedback: "Very helpful answer"
  })
})
```

---

## Document Upload

### Upload Document
```typescript
// POST /api/v1/rag/documents/upload

const formData = new FormData()
formData.append('file', fileInput.files[0])
formData.append('document_type', 'sop')  // sop, script, objection_handler, etc.

const result = await fetch('/api/v1/rag/documents/upload', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
    // Don't set Content-Type - let browser set it with boundary
  },
  body: formData
})

const data = await result.json()
// Returns: { document_id, status, filename, file_url, uwc_job_id }
```

### List Documents
```typescript
// GET /api/v1/rag/documents?page=1&document_type=sop&status=indexed

const docs = await apiCall('/api/v1/rag/documents?page=1')
// Returns paginated list of documents
```

---

## Call Analysis

### Trigger Analysis
```typescript
// POST /api/v1/calls/{call_id}/analyze

const result = await apiCall(`/api/v1/calls/${callId}/analyze`, {
  method: 'POST',
  headers
})

const jobId = result.job_id
// Job processes asynchronously
```

### Poll for Results
```typescript
// GET /api/v1/calls/{call_id}/analysis

async function pollAnalysis(callId: number) {
  const interval = setInterval(async () => {
    const result = await apiCall(`/api/v1/calls/${callId}/analysis`)
    
    if (result.status === 'complete') {
      clearInterval(interval)
      showAnalysis(result)
    } else if (result.status === 'not_analyzed') {
      // Still processing, keep waiting
    }
  }, 3000)  // Poll every 3 seconds
}

interface CallAnalysisResponse {
  call_id: number
  analysis_id: string
  status: string  // "complete" or "not_analyzed"
  transcript?: string
  objections?: string[]
  objection_details?: ObjectionDetail[]
  coaching_tips?: CoachingTip[]
  sentiment_score?: number
  sop_stages_completed?: string[]
  sop_stages_missed?: string[]
  rehash_score?: number
  lead_quality?: string
}
```

### Get Objection Analytics
```typescript
// GET /api/v1/calls/analytics/objections?date_range=last_30_days&rep_id=rep_123

const analytics = await apiCall('/api/v1/calls/analytics/objections?date_range=last_30_days')

// Returns:
{
  date_range: "last_30_days",
  total_calls_analyzed: 150,
  top_objections: [
    {
      objection_type: "price",
      count: 60,
      percentage: 40.0,
      example_quotes: ["That's too expensive", "I can't afford that"]
    }
  ]
}
```

---

## Follow-Up Drafts

### Generate Draft
```typescript
// POST /api/v1/followups/draft

const draft = await apiCall('/api/v1/followups/draft', {
  method: 'POST',
  headers,
  body: JSON.stringify({
    call_id: 123,
    draft_type: 'sms',  // sms, email, call_script
    tone: 'friendly',  // professional, friendly, urgent
    use_personal_clone: true
  })
})

// Returns:
{
  draft_id: "draft_abc123",
  call_id: 123,
  draft_text: "Hi John! Just wanted to follow up...",
  draft_type: "sms",
  status: "pending",
  blocked_by_quiet_hours: false,
  scheduled_send_time: null,
  generated_by: "personal_clone"
}
```

### List Drafts
```typescript
// GET /api/v1/followups/drafts?status=pending&page=1

const drafts = await apiCall('/api/v1/followups/drafts?status=pending')
// Returns paginated list of drafts
// Reps see only their drafts, managers see all
```

### Approve Draft
```typescript
// POST /api/v1/followups/drafts/{draft_id}/approve

// Approve without changes
await apiCall(`/api/v1/followups/drafts/${draftId}/approve`, {
  method: 'POST',
  headers
})

// Approve with modifications
await apiCall(`/api/v1/followups/drafts/${draftId}/approve`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    modified_text: "Updated message text..."
  })
})
```

---

## Personal Clones

### Train Clone
```typescript
// POST /api/v1/clone/train

const job = await apiCall('/api/v1/clone/train', {
  method: 'POST',
  headers,
  body: JSON.stringify({
    rep_id: "rep_123",
    training_data_type: "mixed",
    training_call_ids: [101, 102, 103],
    training_media_urls: [
      "https://youtube.com/shorts/abc123"
    ],
    notes: "Using top performing calls"
  })
})

// Returns: { job_id, status: "pending", progress: 0 }
```

### Check Training Status
```typescript
// GET /api/v1/clone/{rep_id}/status

const status = await apiCall(`/api/v1/clone/${repId}/status`)

// Returns:
{
  job_id: "job_xyz",
  rep_id: "rep_123",
  status: "processing",  // pending, processing, completed, failed
  progress_percent: 45,
  current_epoch: 3,
  total_epochs: 10,
  quality_score: null,  // Set when complete
  created_at: "2025-10-09T12:00:00Z"
}

// Display progress bar: {progress_percent}%
```

---

## Error Handling

### Standard Error Codes

```typescript
enum ErrorCodes {
  // Auth
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  
  // Not Found
  CALL_NOT_FOUND = 'CALL_NOT_FOUND',
  USER_NOT_FOUND = 'USER_NOT_FOUND',
  DOCUMENT_NOT_FOUND = 'DOCUMENT_NOT_FOUND',
  
  // Validation
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  
  // Rate Limiting
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  
  // External Services
  UWC_UNAVAILABLE = 'UWC_UNAVAILABLE',
  
  // Internal
  INTERNAL_ERROR = 'INTERNAL_ERROR'
}

// Handle errors
try {
  const result = await apiCall(endpoint, options)
} catch (error) {
  if (error.error_code === 'RATE_LIMIT_EXCEEDED') {
    showMessage("Too many requests, please wait")
  } else if (error.error_code === 'FORBIDDEN') {
    showMessage("You don't have permission for this")
  } else {
    showMessage(error.message)  // Generic error message
  }
}
```

---

## Development vs Production

### Mock Mode (Current)

All endpoints work with realistic mock data:
- Ask Otto returns contextual answers
- Analysis returns mock coaching/objections
- Follow-ups generate template messages
- Training jobs track mock progress

**For Development**:
```
ENABLE_UWC_RAG=false
ENABLE_UWC_ASR=false
ENABLE_UWC_FOLLOWUPS=false
ENABLE_UWC_TRAINING=false
```

### Real AI Mode (Week 5+)

When UWC integration is enabled:
- Same API endpoints
- Same request/response format
- Real AI responses
- No frontend changes needed

**For Production**:
```
ENABLE_UWC_RAG=true
ENABLE_UWC_ASR=true
ENABLE_UWC_FOLLOWUPS=true
ENABLE_UWC_TRAINING=true
```

---

## Rate Limiting

### Limits
- **Per User**: 60 requests/minute
- **Per Tenant**: 600 requests/minute

### Handling 429 Errors
```typescript
if (response.status === 429) {
  const retryAfter = response.headers.get('Retry-After') || 60
  // Wait and retry
  await sleep(retryAfter * 1000)
  return retry()
}
```

---

## Role-Based Access

### Data Scoping Rules

**Executive (exec)**:
- ✅ Company-wide data access
- ✅ All endpoints available
- ✅ Ask Otto sees all company data

**Manager**:
- ✅ Team-wide data access
- ✅ Can create/view but not delete
- ✅ Ask Otto sees their team's data

**CSR (Receptionist)**:
- ✅ Call/lead data access
- ❌ Cannot see rep appointments
- ✅ Ask Otto sees calls/leads only

**Rep (Sales Representative)**:
- ✅ Only their own data
- ❌ Cannot see other reps' data
- ✅ Ask Otto sees only their data

### Implementing in Frontend

```typescript
// Use Clerk's role from JWT
const { user } = useUser()
const userRole = user.publicMetadata.role

// Show/hide features based on role
if (userRole === 'exec' || userRole === 'manager') {
  // Show company-wide analytics
}

if (userRole === 'rep') {
  // Show only personal stats
}

// Backend enforces access - frontend just improves UX
```

---

## Pagination

All list endpoints support pagination:

```typescript
interface PaginationParams {
  page?: number  // Default: 1
  page_size?: number  // Default: 50
}

// Example
const calls = await apiCall('/api/v1/calls?page=1&page_size=50')

// Response includes pagination metadata
calls.meta.total  // Total items
calls.meta.has_next  // More pages available?
calls.meta.has_prev  // Previous page available?
```

---

## Async Job Pattern

For long-running operations (analysis, training):

### Step 1: Trigger Job
```typescript
const response = await apiCall('/api/v1/calls/123/analyze', {
  method: 'POST'
})

const jobId = response.job_id  // Save this
```

### Step 2: Poll for Completion
```typescript
async function pollJob(jobId: string, checkEndpoint: string) {
  let attempts = 0
  const maxAttempts = 60  // 3 minutes (3s interval)
  
  const interval = setInterval(async () => {
    attempts++
    
    const status = await apiCall(checkEndpoint)
    
    if (status.status === 'complete') {
      clearInterval(interval)
      onComplete(status)
    } else if (status.status === 'failed') {
      clearInterval(interval)
      onError(status.error_message)
    } else if (attempts >= maxAttempts) {
      clearInterval(interval)
      onTimeout()
    }
  }, 3000)
}
```

---

## Feature-Specific Integration

### 1. Otto GPT Page

**Components Needed**:
- Search input
- Response display
- Citation list
- Feedback buttons (thumbs up/down)

**API Calls**:
1. `POST /api/v1/rag/query` - Get answer
2. `POST /api/v1/rag/queries/{id}/feedback` - Submit rating

### 2. Call Details Page

**Components Needed**:
- Analyze button
- Transcript display
- Objections list
- Coaching tips
- SOP checklist

**API Calls**:
1. `POST /api/v1/calls/{id}/analyze` - Trigger
2. `GET /api/v1/calls/{id}/analysis` - Get results (poll)

### 3. Receptionist Dashboard

**Components Needed**:
- Objection chart (horizontal bar)
- Top objections card
- Coaching opportunities

**API Calls**:
1. `GET /api/v1/calls/analytics/objections?date_range=last_30_days`

### 4. Follow-Up Flow (Rep Mobile)

**Components Needed**:
- Generate draft button
- Draft preview
- Edit draft textarea
- Approve/reject buttons
- Quiet hours notice

**API Calls**:
1. `POST /api/v1/followups/draft` - Generate
2. `POST /api/v1/followups/drafts/{id}/approve` - Approve
3. `GET /api/v1/followups/drafts?status=pending` - List pending

### 5. Personal Clone Training (Rep Mobile)

**Components Needed**:
- Upload video/select calls
- Training progress bar
- Quality score display

**API Calls**:
1. `POST /api/v1/clone/train` - Start training
2. `GET /api/v1/clone/{rep_id}/status` - Poll status

### 6. Document Management (Exec Web)

**Components Needed**:
- File upload
- Document list
- Delete confirmation

**API Calls**:
1. `POST /api/v1/rag/documents/upload` - Upload
2. `GET /api/v1/rag/documents` - List
3. `DELETE /api/v1/rag/documents/{id}` - Delete

---

## Testing

### Local Development

1. Point to local backend:
```typescript
const BASE_URL = 'http://localhost:8000'
```

2. All endpoints return mock data (realistic responses)

3. Test user flows without real AI

### Staging Environment

1. Point to staging:
```typescript
const BASE_URL = 'https://otto-staging.fly.dev'
```

2. Use real Clerk tokens

3. Same mock responses (until UWC integrated)

---

## Common Patterns

### Loading States
```vue
<script setup>
const loading = ref(false)
const error = ref(null)
const data = ref(null)

async function fetchData() {
  loading.value = true
  error.value = null
  
  try {
    data.value = await apiCall(endpoint, options)
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div v-if="loading">Loading...</div>
  <div v-else-if="error">Error: {{ error }}</div>
  <div v-else>{{ data }}</div>
</template>
```

### Debounced Search (Ask Otto)
```typescript
import { useDebounceFn } from '@vueuse/core'

const query = ref('')
const results = ref(null)

const debouncedSearch = useDebounceFn(async (q: string) => {
  if (q.length < 3) return
  
  results.value = await apiCall('/api/v1/rag/query', {
    method: 'POST',
    body: JSON.stringify({ query: q })
  })
}, 500)  // Wait 500ms after user stops typing

watch(query, debouncedSearch)
```

---

## Support & Questions

### If Something Doesn't Work

1. **Check request_id in error response** - Share with backend team
2. **Check browser console** - Look for network errors
3. **Check Clerk token** - Ensure valid and not expired
4. **Check role** - Verify you have permission for endpoint

### Backend Team Contact

- **Endpoint not working?** - Share request_id from error
- **Need new endpoint?** - Describe use case
- **Schema questions?** - Reference this guide

### Documentation

- **Full implementation details**: `WEEK1_2_3_4_IMPLEMENTATION_COMPLETE.md`
- **Database models**: `ottoai-backend/services/dashboard/app/models/`
- **API routes**: `ottoai-backend/services/dashboard/app/routes/`

---

## Quick Reference

### All Endpoints

**Ask Otto**:
- `POST /api/v1/rag/query`
- `GET /api/v1/rag/queries`
- `POST /api/v1/rag/queries/{id}/feedback`

**Documents**:
- `POST /api/v1/rag/documents/upload`
- `GET /api/v1/rag/documents`
- `DELETE /api/v1/rag/documents/{id}`

**Analysis**:
- `POST /api/v1/calls/{id}/analyze`
- `GET /api/v1/calls/{id}/analysis`
- `POST /api/v1/calls/analyze-batch`
- `GET /api/v1/calls/analytics/objections`

**Follow-Ups**:
- `POST /api/v1/followups/draft`
- `GET /api/v1/followups/drafts`
- `POST /api/v1/followups/drafts/{id}/approve`
- `POST /api/v1/followups/drafts/{id}/send`

**Personal Clones**:
- `POST /api/v1/clone/train`
- `GET /api/v1/clone/{rep_id}/status`
- `GET /api/v1/clone/{rep_id}/history`

---

**Status**: ✅ **BACKEND READY FOR FRONTEND INTEGRATION**  
**Mock Mode**: All endpoints functional with realistic mock data  
**Production Mode**: Will activate when UWC credentials configured (no frontend changes needed)


