# OttoAI Platform - UWC Contract Test Plan

**Date**: September 22, 2025  
**Purpose**: Contract validation with UWC staging environment  
**Scope**: Otto→UWC API calls and UWC→Otto webhook integration testing

## 1. Purpose

This document defines the contract testing strategy for OttoAI's integration with the Unified Workflow Composer (UWC) staging environment. The tests validate:

- **API Contract Compliance**: Request/response schemas, headers, authentication
- **Webhook Integration**: HMAC verification, idempotency, event processing
- **Error Handling**: Retry logic, circuit breakers, timeout behavior
- **Performance**: Latency SLAs, throughput limits, backpressure handling
- **Security**: Authentication, authorization, data validation

## 2. Test Matrix

### 2.1 Otto→UWC API Calls

| Endpoint | Request Schema | Expected Response | Error/Retry Behavior | Validation Criteria |
|----------|----------------|------------------|---------------------|-------------------|
| **ASR Batch Processing** | | | | |
| `POST /uwc/v1/asr/batch` | `ASRBatchRequest` | `ASRBatchResponse` | 3 retries, 5s timeout | Headers: `Authorization`, `X-Company-ID`, `X-Request-ID`<br/>HMAC: SHA256 signature<br/>Latency: <2s |
| **RAG Query** | | | | |
| `POST /uwc/v1/rag/query` | `RAGQueryRequest` | `RAGQueryResponse` | 3 retries, 10s timeout | Headers: `Authorization`, `X-Company-ID`, `X-Request-ID`<br/>HMAC: SHA256 signature<br/>Latency: <5s |
| **Document Indexing** | | | | |
| `POST /uwc/v1/documents/index` | `DocumentIndexRequest` | `DocumentIndexResponse` | 3 retries, 15s timeout | Headers: `Authorization`, `X-Company-ID`, `X-Request-ID`<br/>HMAC: SHA256 signature<br/>Latency: <10s |
| **Training Job Submission** | | | | |
| `POST /uwc/v1/training/submit` | `TrainingJobRequest` | `TrainingJobResponse` | 3 retries, 30s timeout | Headers: `Authorization`, `X-Company-ID`, `X-Request-ID`<br/>HMAC: SHA256 signature<br/>Latency: <15s |

### 2.2 UWC→Otto Webhooks

| Endpoint | Request Schema | Expected Response | Error/Retry Behavior | Validation Criteria |
|----------|----------------|------------------|---------------------|-------------------|
| **ASR Completion** | | | | |
| `POST /webhooks/uwc/asr-complete` | `ASRCompleteWebhook` | `200 OK` | Idempotent, 3 retries | HMAC: SHA256 verification<br/>Idempotency: Duplicate detection<br/>Latency: <1s processing |
| **RAG Results** | | | | |
| `POST /webhooks/uwc/rag-results` | `RAGResultsWebhook` | `200 OK` | Idempotent, 3 retries | HMAC: SHA256 verification<br/>Idempotency: Duplicate detection<br/>Latency: <1s processing |
| **Training Status** | | | | |
| `POST /webhooks/uwc/training-status` | `TrainingStatusWebhook` | `200 OK` | Idempotent, 3 retries | HMAC: SHA256 verification<br/>Idempotency: Duplicate detection<br/>Latency: <1s processing |
| **Document Processing** | | | | |
| `POST /webhooks/uwc/document-processed` | `DocumentProcessedWebhook` | `200 OK` | Idempotent, 3 retries | HMAC: SHA256 verification<br/>Idempotency: Duplicate detection<br/>Latency: <1s processing |

## 3. Request/Response Schemas

### 3.1 ASR Batch Processing

#### Request Schema (`ASRBatchRequest`)
```json
{
  "request_id": "string",
  "company_id": "string",
  "audio_urls": [
    {
      "url": "string",
      "call_id": "string",
      "metadata": {
        "tenant_id": "string",
        "rep_id": "string",
        "meeting_id": "string"
      }
    }
  ],
  "options": {
    "language": "en-US",
    "punctuation": true,
    "speaker_diarization": true
  }
}
```

#### Response Schema (`ASRBatchResponse`)
```json
{
  "request_id": "string",
  "status": "processing|completed|failed",
  "job_id": "string",
  "estimated_completion": "2025-09-22T15:30:00Z",
  "results": [
    {
      "call_id": "string",
      "transcript": "string",
      "confidence": 0.95,
      "speakers": [
        {
          "speaker_id": "string",
          "segments": [
            {
              "start_time": 0.0,
              "end_time": 5.2,
              "text": "string"
            }
          ]
        }
      ]
    }
  ],
  "errors": [
    {
      "call_id": "string",
      "error": "string",
      "code": "AUDIO_FORMAT_UNSUPPORTED"
    }
  ]
}
```

### 3.2 RAG Query

#### Request Schema (`RAGQueryRequest`)
```json
{
  "request_id": "string",
  "company_id": "string",
  "query": "string",
  "context": {
    "tenant_id": "string",
    "rep_id": "string",
    "meeting_id": "string"
  },
  "options": {
    "max_results": 10,
    "similarity_threshold": 0.7,
    "include_metadata": true
  }
}
```

#### Response Schema (`RAGQueryResponse`)
```json
{
  "request_id": "string",
  "results": [
    {
      "document_id": "string",
      "content": "string",
      "similarity_score": 0.85,
      "metadata": {
        "call_id": "string",
        "rep_id": "string",
        "meeting_id": "string",
        "created_at": "2025-09-22T15:30:00Z"
      }
    }
  ],
  "total_results": 5,
  "query_time_ms": 150
}
```

### 3.3 Document Indexing

#### Request Schema (`DocumentIndexRequest`)
```json
{
  "request_id": "string",
  "company_id": "string",
  "documents": [
    {
      "document_id": "string",
      "content": "string",
      "metadata": {
        "tenant_id": "string",
        "rep_id": "string",
        "meeting_id": "string",
        "document_type": "transcript|analysis|followup",
        "created_at": "2025-09-22T15:30:00Z"
      }
    }
  ],
  "options": {
    "chunk_size": 1000,
    "overlap": 200,
    "embedding_model": "text-embedding-ada-002"
  }
}
```

#### Response Schema (`DocumentIndexResponse`)
```json
{
  "request_id": "string",
  "status": "processing|completed|failed",
  "job_id": "string",
  "indexed_documents": [
    {
      "document_id": "string",
      "status": "indexed|failed",
      "chunks_created": 5,
      "error": "string"
    }
  ],
  "total_chunks": 25
}
```

### 3.4 Training Job Submission

#### Request Schema (`TrainingJobRequest`)
```json
{
  "request_id": "string",
  "company_id": "string",
  "training_data": {
    "media_urls": [
      {
        "url": "string",
        "type": "video|audio",
        "duration": 120,
        "metadata": {
          "rep_id": "string",
          "content_type": "reel|short|presentation"
        }
      }
    ],
    "transcripts": [
      {
        "text": "string",
        "metadata": {
          "rep_id": "string",
          "call_id": "string"
        }
      }
    ]
  },
  "options": {
    "model_type": "personal_clone",
    "training_epochs": 10,
    "learning_rate": 0.001
  }
}
```

#### Response Schema (`TrainingJobResponse`)
```json
{
  "request_id": "string",
  "job_id": "string",
  "status": "queued|processing|completed|failed",
  "estimated_completion": "2025-09-22T18:30:00Z",
  "progress": {
    "current_epoch": 3,
    "total_epochs": 10,
    "loss": 0.25,
    "accuracy": 0.85
  }
}
```

## 4. Webhook Schemas

### 4.1 ASR Completion Webhook

#### Request Schema (`ASRCompleteWebhook`)
```json
{
  "event_type": "asr.completed",
  "event_id": "string",
  "timestamp": "2025-09-22T15:30:00Z",
  "data": {
    "job_id": "string",
    "request_id": "string",
    "company_id": "string",
    "results": [
      {
        "call_id": "string",
        "transcript": "string",
        "confidence": 0.95,
        "speakers": [
          {
            "speaker_id": "string",
            "segments": [
              {
                "start_time": 0.0,
                "end_time": 5.2,
                "text": "string"
              }
            ]
          }
        ]
      }
    ],
    "errors": [
      {
        "call_id": "string",
        "error": "string",
        "code": "AUDIO_FORMAT_UNSUPPORTED"
      }
    ]
  }
}
```

#### Expected Response
```json
{
  "status": "processed",
  "message": "ASR results processed successfully"
}
```

### 4.2 RAG Results Webhook

#### Request Schema (`RAGResultsWebhook`)
```json
{
  "event_type": "rag.results",
  "event_id": "string",
  "timestamp": "2025-09-22T15:30:00Z",
  "data": {
    "request_id": "string",
    "company_id": "string",
    "query": "string",
    "results": [
      {
        "document_id": "string",
        "content": "string",
        "similarity_score": 0.85,
        "metadata": {
          "call_id": "string",
          "rep_id": "string",
          "meeting_id": "string",
          "created_at": "2025-09-22T15:30:00Z"
        }
      }
    ],
    "total_results": 5,
    "query_time_ms": 150
  }
}
```

#### Expected Response
```json
{
  "status": "processed",
  "message": "RAG results processed successfully"
}
```

### 4.3 Training Status Webhook

#### Request Schema (`TrainingStatusWebhook`)
```json
{
  "event_type": "training.status_update",
  "event_id": "string",
  "timestamp": "2025-09-22T15:30:00Z",
  "data": {
    "job_id": "string",
    "company_id": "string",
    "status": "processing|completed|failed",
    "progress": {
      "current_epoch": 3,
      "total_epochs": 10,
      "loss": 0.25,
      "accuracy": 0.85
    },
    "model_url": "string",
    "error": "string"
  }
}
```

#### Expected Response
```json
{
  "status": "processed",
  "message": "Training status updated successfully"
}
```

### 4.4 Document Processed Webhook

#### Request Schema (`DocumentProcessedWebhook`)
```json
{
  "event_type": "document.processed",
  "event_id": "string",
  "timestamp": "2025-09-22T15:30:00Z",
  "data": {
    "job_id": "string",
    "company_id": "string",
    "document_id": "string",
    "status": "indexed|failed",
    "chunks_created": 5,
    "error": "string"
  }
}
```

#### Expected Response
```json
{
  "status": "processed",
  "message": "Document processing status updated successfully"
}
```

## 5. Authentication & Security

### 5.1 Otto→UWC Authentication

#### Headers Required
```
Authorization: Bearer {uwc_api_token}
X-Company-ID: {tenant_id}
X-Request-ID: {uuid}
Content-Type: application/json
X-Signature: {hmac_sha256_signature}
```

#### HMAC Signature Generation
```python
import hmac
import hashlib
import json

def generate_signature(secret_key: str, payload: dict, timestamp: str) -> str:
    """Generate HMAC-SHA256 signature for UWC requests"""
    message = f"{timestamp}:{json.dumps(payload, sort_keys=True)}"
    signature = hmac.new(
        secret_key.encode('utf-8'),
        message.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()
    return signature
```

### 5.2 UWC→Otto Webhook Authentication

#### Headers Required
```
X-UWC-Signature: {hmac_sha256_signature}
X-UWC-Timestamp: {unix_timestamp}
Content-Type: application/json
```

#### HMAC Verification
```python
def verify_uwc_signature(signature: str, payload: str, timestamp: str, secret: str) -> bool:
    """Verify HMAC-SHA256 signature from UWC webhooks"""
    expected_signature = hmac.new(
        secret.encode('utf-8'),
        f"{timestamp}:{payload}".encode('utf-8'),
        hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(signature, expected_signature)
```

## 6. Error Handling & Retry Logic

### 6.1 Otto→UWC Retry Strategy

| HTTP Status | Retry Count | Backoff | Action |
|-------------|-------------|---------|---------|
| 429 (Rate Limited) | 3 | Exponential (1s, 2s, 4s) | Wait and retry |
| 500 (Server Error) | 3 | Exponential (1s, 2s, 4s) | Retry with same payload |
| 502/503 (Bad Gateway) | 3 | Exponential (1s, 2s, 4s) | Retry with same payload |
| 401 (Unauthorized) | 0 | None | Fail immediately |
| 403 (Forbidden) | 0 | None | Fail immediately |
| 404 (Not Found) | 0 | None | Fail immediately |

### 6.2 UWC→Otto Webhook Retry Strategy

| HTTP Status | Retry Count | Backoff | Action |
|-------------|-------------|---------|---------|
| 429 (Rate Limited) | 3 | Exponential (1s, 2s, 4s) | Wait and retry |
| 500 (Server Error) | 3 | Exponential (1s, 2s, 4s) | Retry with same payload |
| 502/503 (Bad Gateway) | 3 | Exponential (1s, 2s, 4s) | Retry with same payload |
| 401 (Unauthorized) | 0 | None | Fail immediately |
| 403 (Forbidden) | 0 | None | Fail immediately |
| 404 (Not Found) | 0 | None | Fail immediately |

## 7. Performance SLAs

### 7.1 Latency Requirements

| Endpoint | P50 | P95 | P99 | Max |
|----------|-----|-----|-----|-----|
| ASR Batch Processing | <2s | <5s | <10s | <15s |
| RAG Query | <1s | <3s | <5s | <8s |
| Document Indexing | <5s | <10s | <15s | <20s |
| Training Job Submission | <10s | <20s | <30s | <45s |
| Webhook Processing | <500ms | <1s | <2s | <3s |

### 7.2 Throughput Limits

| Endpoint | Requests/Minute | Burst Limit | Rate Limit |
|----------|----------------|-------------|------------|
| ASR Batch Processing | 100 | 200 | 1000/hour |
| RAG Query | 500 | 1000 | 10000/hour |
| Document Indexing | 50 | 100 | 500/hour |
| Training Job Submission | 10 | 20 | 100/hour |
| Webhook Processing | 1000 | 2000 | 10000/hour |

## 8. Local Simulation with Mocked Payloads

### 8.1 Mock UWC Server

#### Setup
```bash
# Install mock server dependencies
pip install fastapi uvicorn httpx

# Start mock UWC server
python scripts/mock_uwc_server.py --port 8080
```

#### Mock Endpoints
- `POST /uwc/v1/asr/batch` - Returns mock ASR results
- `POST /uwc/v1/rag/query` - Returns mock RAG results
- `POST /uwc/v1/documents/index` - Returns mock indexing status
- `POST /uwc/v1/training/submit` - Returns mock training job

### 8.2 Mock Payloads

#### ASR Batch Request Mock
```json
{
  "request_id": "test-asr-001",
  "company_id": "test-tenant-123",
  "audio_urls": [
    {
      "url": "https://example.com/audio/call-001.mp3",
      "call_id": "call-001",
      "metadata": {
        "tenant_id": "test-tenant-123",
        "rep_id": "rep-001",
        "meeting_id": "meeting-001"
      }
    }
  ],
  "options": {
    "language": "en-US",
    "punctuation": true,
    "speaker_diarization": true
  }
}
```

#### RAG Query Request Mock
```json
{
  "request_id": "test-rag-001",
  "company_id": "test-tenant-123",
  "query": "What did the customer say about pricing?",
  "context": {
    "tenant_id": "test-tenant-123",
    "rep_id": "rep-001",
    "meeting_id": "meeting-001"
  },
  "options": {
    "max_results": 10,
    "similarity_threshold": 0.7,
    "include_metadata": true
  }
}
```

#### Document Index Request Mock
```json
{
  "request_id": "test-doc-001",
  "company_id": "test-tenant-123",
  "documents": [
    {
      "document_id": "doc-001",
      "content": "Customer called about pricing for solar panels. They are interested in the 10kW system.",
      "metadata": {
        "tenant_id": "test-tenant-123",
        "rep_id": "rep-001",
        "meeting_id": "meeting-001",
        "document_type": "transcript",
        "created_at": "2025-09-22T15:30:00Z"
      }
    }
  ],
  "options": {
    "chunk_size": 1000,
    "overlap": 200,
    "embedding_model": "text-embedding-ada-002"
  }
}
```

#### Training Job Request Mock
```json
{
  "request_id": "test-training-001",
  "company_id": "test-tenant-123",
  "training_data": {
    "media_urls": [
      {
        "url": "https://example.com/media/rep-001-presentation.mp4",
        "type": "video",
        "duration": 120,
        "metadata": {
          "rep_id": "rep-001",
          "content_type": "presentation"
        }
      }
    ],
    "transcripts": [
      {
        "text": "Hello, I'm John from Solar Solutions. I'd like to discuss your energy needs.",
        "metadata": {
          "rep_id": "rep-001",
          "call_id": "call-001"
        }
      }
    ]
  },
  "options": {
    "model_type": "personal_clone",
    "training_epochs": 10,
    "learning_rate": 0.001
  }
}
```

### 8.3 Mock Webhook Payloads

#### ASR Complete Webhook Mock
```json
{
  "event_type": "asr.completed",
  "event_id": "test-event-001",
  "timestamp": "2025-09-22T15:30:00Z",
  "data": {
    "job_id": "job-001",
    "request_id": "test-asr-001",
    "company_id": "test-tenant-123",
    "results": [
      {
        "call_id": "call-001",
        "transcript": "Hello, this is John from Solar Solutions. I'm calling about your interest in solar panels.",
        "confidence": 0.95,
        "speakers": [
          {
            "speaker_id": "speaker-001",
            "segments": [
              {
                "start_time": 0.0,
                "end_time": 5.2,
                "text": "Hello, this is John from Solar Solutions."
              }
            ]
          }
        ]
      }
    ],
    "errors": []
  }
}
```

#### RAG Results Webhook Mock
```json
{
  "event_type": "rag.results",
  "event_id": "test-event-002",
  "timestamp": "2025-09-22T15:30:00Z",
  "data": {
    "request_id": "test-rag-001",
    "company_id": "test-tenant-123",
    "query": "What did the customer say about pricing?",
    "results": [
      {
        "document_id": "doc-001",
        "content": "Customer called about pricing for solar panels. They are interested in the 10kW system.",
        "similarity_score": 0.85,
        "metadata": {
          "call_id": "call-001",
          "rep_id": "rep-001",
          "meeting_id": "meeting-001",
          "created_at": "2025-09-22T15:30:00Z"
        }
      }
    ],
    "total_results": 1,
    "query_time_ms": 150
  }
}
```

#### Training Status Webhook Mock
```json
{
  "event_type": "training.status_update",
  "event_id": "test-event-003",
  "timestamp": "2025-09-22T15:30:00Z",
  "data": {
    "job_id": "job-001",
    "company_id": "test-tenant-123",
    "status": "processing",
    "progress": {
      "current_epoch": 3,
      "total_epochs": 10,
      "loss": 0.25,
      "accuracy": 0.85
    },
    "model_url": null,
    "error": null
  }
}
```

#### Document Processed Webhook Mock
```json
{
  "event_type": "document.processed",
  "event_id": "test-event-004",
  "timestamp": "2025-09-22T15:30:00Z",
  "data": {
    "job_id": "job-001",
    "company_id": "test-tenant-123",
    "document_id": "doc-001",
    "status": "indexed",
    "chunks_created": 5,
    "error": null
  }
}
```

## 9. Test Execution Strategy

### 9.1 Pre-Staging Tests (Local)

#### Setup
```bash
# Start mock UWC server
python scripts/mock_uwc_server.py --port 8080

# Start OttoAI backend
cd ottoai-backend/services/dashboard
python -m uvicorn app.main:app --port 8000

# Run contract tests
pytest tests/contract/test_uwc_integration.py -v
```

#### Test Cases
1. **Authentication Tests
   - Valid JWT token acceptance
   - Invalid token rejection
   - Expired token handling
   - Missing authorization header

2. **Request Schema Validation**
   - Valid request acceptance
   - Invalid schema rejection
   - Missing required fields
   - Type validation

3. **Response Schema Validation**
   - Valid response parsing
   - Invalid response handling
   - Missing fields detection
   - Type coercion

4. **HMAC Signature Validation**
   - Valid signature acceptance
   - Invalid signature rejection
   - Missing signature handling
   - Timestamp validation

5. **Idempotency Testing**
   - Duplicate request handling
   - Idempotency key generation
   - Database state consistency

6. **Error Handling**
   - Network timeout simulation
   - Server error simulation
   - Rate limiting simulation
   - Circuit breaker testing

### 9.2 Staging Tests (UWC Integration)

#### Setup
```bash
# Configure staging environment
export UWC_API_URL="https://uwc-staging.example.com"
export UWC_API_KEY="staging-api-key"
export UWC_WEBHOOK_SECRET="staging-webhook-secret"

# Run staging tests
pytest tests/contract/test_uwc_staging.py -v
```

#### Test Cases
1. **End-to-End Integration**
   - Complete ASR workflow
   - Complete RAG workflow
   - Complete document indexing workflow
   - Complete training workflow

2. **Performance Testing**
   - Latency measurement
   - Throughput testing
   - Load testing
   - Stress testing

3. **Security Testing**
   - HMAC signature verification
   - Authentication validation
   - Authorization testing
   - Data validation

4. **Reliability Testing**
   - Retry logic validation
   - Circuit breaker testing
   - Error recovery testing
   - Data consistency testing

## 10. Success Criteria

### 10.1 Functional Requirements
- ✅ All API endpoints respond with correct schemas
- ✅ All webhook endpoints process events correctly
- ✅ HMAC signature verification works
- ✅ Idempotency protection functions
- ✅ Error handling and retry logic works
- ✅ Authentication and authorization work

### 10.2 Performance Requirements
- ✅ ASR batch processing <2s (P50)
- ✅ RAG queries <1s (P50)
- ✅ Document indexing <5s (P50)
- ✅ Webhook processing <500ms (P50)
- ✅ Throughput meets requirements

### 10.3 Security Requirements
- ✅ All requests authenticated
- ✅ All webhooks HMAC verified
- ✅ No data leakage between tenants
- ✅ Input validation prevents injection
- ✅ Rate limiting prevents abuse

### 10.4 Reliability Requirements
- ✅ Retry logic handles transient failures
- ✅ Circuit breakers prevent cascade failures
- ✅ Idempotency prevents duplicate processing
- ✅ Error logging captures all failures
- ✅ Monitoring detects issues

## 11. Monitoring & Alerting

### 11.1 Metrics to Monitor
- Request latency (P50, P95, P99)
- Request success rate
- Webhook processing time
- Error rates by endpoint
- Retry attempt counts
- Circuit breaker activations

### 11.2 Alerts to Configure
- Latency exceeds SLA thresholds
- Error rate >5%
- Webhook processing failures
- Authentication failures
- Rate limiting activations
- Circuit breaker activations

### 11.3 Dashboards
- UWC Integration Health Dashboard
- Performance Metrics Dashboard
- Error Analysis Dashboard
- Security Monitoring Dashboard

## 12. Rollback Plan

### 12.1 Rollback Triggers
- Error rate >10%
- Latency exceeds SLA by 2x
- Authentication failures >5%
- Data corruption detected
- Security breach detected

### 12.2 Rollback Steps
1. Disable UWC integration feature flag
2. Revert to previous API version
3. Notify stakeholders
4. Investigate root cause
5. Implement fix
6. Re-enable integration

## 13. Documentation

### 13.1 API Documentation
- OpenAPI specification for all endpoints
- Request/response examples
- Error code documentation
- Authentication guide

### 13.2 Integration Guide
- Setup instructions
- Configuration guide
- Troubleshooting guide
- Best practices

### 13.3 Monitoring Guide
- Metrics explanation
- Alert configuration
- Dashboard usage
- Incident response

---

**Next Steps**: 
1. Implement UWC client service (I001)
2. Set up staging environment
3. Execute contract tests
4. Monitor integration health
5. Iterate based on results
