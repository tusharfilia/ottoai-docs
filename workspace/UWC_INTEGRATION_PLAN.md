# UWC Integration Plan

## 🎯 **Integration Overview**

This document outlines the comprehensive plan for integrating UWC/Shunya services into the Otto AI platform, replacing temporary solutions with production-ready UWC services.

## 📊 **Current vs Future Architecture**

### **Current Temporary Setup**
```
CallRail → Deepgram (ASR) → Otto Analysis → Local Storage
Mobile Recording → Deepgram (ASR) → Otto Analysis → Local Storage
Twilio → Deepgram (ASR) → Otto Analysis → Local Storage
```

### **Future UWC Integration**
```
CallRail → UWC ASR → UWC ML Analysis → UWC RAG → Otto Dashboard
Mobile Recording → UWC ASR → UWC ML Analysis → UWC RAG → Otto Dashboard
Twilio → UWC ASR → UWC ML Analysis → UWC RAG → Otto Dashboard
```

## 🔧 **Integration Phases**

### **Phase 1: UWC Client Setup (Week 1)**
- [ ] Create UWC API client service
- [ ] Implement JWT authentication for UWC
- [ ] Set up UWC environment configuration
- [ ] Create UWC service interfaces

### **Phase 2: Core Services Integration (Week 2-3)**
- [ ] **ASR Integration**: Replace Deepgram with UWC ASR
- [ ] **ML Analysis**: Integrate UWC voice intelligence services
- [ ] **Document Processing**: Integrate UWC document ingestion
- [ ] **RAG Services**: Integrate UWC Ask Otto capabilities

### **Phase 3: Advanced Features (Week 4)**
- [ ] **Personal Clones**: Integrate UWC personal AI training
- [ ] **Follow-up Generation**: Integrate UWC AI follow-up services
- [ ] **Analytics**: Integrate UWC analytics and reporting
- [ ] **Webhooks**: Implement UWC webhook handling

### **Phase 4: Testing & Optimization (Week 5)**
- [ ] **Integration Testing**: Test all UWC endpoints
- [ ] **Performance Testing**: Validate SLAs and rate limits
- [ ] **Error Handling**: Implement retry logic and fallbacks
- [ ] **Monitoring**: Set up UWC service monitoring

## 🏗️ **Implementation Details**

### **1. UWC API Client Service**

```python
# services/uwc_client.py
class UWCClient:
    def __init__(self, base_url: str, jwt_token: str):
        self.base_url = base_url
        self.jwt_token = jwt_token
        self.session = httpx.AsyncClient(
            headers={
                "Authorization": f"Bearer {jwt_token}",
                "X-Company-ID": company_id,
                "X-Request-ID": request_id
            }
        )
    
    async def transcribe_audio(self, audio_url: str) -> TranscriptionResponse:
        """Replace Deepgram with UWC ASR"""
        
    async def analyze_call(self, call_id: str) -> CallAnalysisResponse:
        """Replace local analysis with UWC ML Analysis"""
        
    async def query_rag(self, query: str, context: dict) -> RAGResponse:
        """Replace local RAG with UWC RAG services"""
        
    async def process_document(self, document_url: str) -> DocumentResponse:
        """Integrate UWC document processing"""
```

### **2. Service Integration Points**

#### **ASR Integration**
- **Replace**: `services/transcript_analysis/transcript_analyzer.py`
- **With**: UWC ASR endpoint `/api/v1/asr/transcribe`
- **Benefits**: Better accuracy, lower latency, unified processing

#### **Voice Intelligence Integration**
- **Replace**: Local AI analysis in `routes/call_rail.py`
- **With**: UWC endpoints:
  - `/api/v1/calls/{call_id}/lead-classification`
  - `/api/v1/calls/{call_id}/objections`
  - `/api/v1/calls/{call_id}/sop-analysis`
  - `/api/v1/calls/{call_id}/coaching`

#### **RAG Integration**
- **Replace**: Local RAG in `routes/rag.py`
- **With**: UWC WebSocket endpoint `/api/v1/rag/query`
- **Benefits**: Real-time streaming, better context, role-based data access

#### **Document Processing Integration**
- **Replace**: Local document processing
- **With**: UWC endpoints:
  - `/api/v1/ingestion/documents/upload`
  - `/api/v1/ingestion/documents/complete`
  - `/api/v1/ingestion/sop-documents`
  - `/api/v1/ingestion/training-documents`

### **3. Configuration Updates**

```python
# config.py additions
class Settings:
    # UWC Configuration
    UWC_BASE_URL: str = "https://otto.shunyalabs.ai"  # Live Mock API
    UWC_JWT_TOKEN: str = os.getenv("UWC_JWT_TOKEN")
    UWC_COMPANY_ID: str = os.getenv("UWC_COMPANY_ID")
    
    # UWC Service URLs
    UWC_ASR_URL: str = f"{UWC_BASE_URL}/api/v1/asr/transcribe"
    UWC_RAG_URL: str = f"{UWC_BASE_URL}/api/v1/rag/query"
    UWC_DOCS_URL: str = f"{UWC_BASE_URL}/api/v1/ingestion/documents"
    
    # UWC Performance Settings
    UWC_TIMEOUT: int = 120  # 2 minutes
    UWC_MAX_RETRIES: int = 3
    UWC_RETRY_DELAY: int = 1  # seconds
```

### **4. Error Handling & Fallbacks**

```python
# services/uwc_fallback.py
class UWCFallbackService:
    async def transcribe_with_fallback(self, audio_url: str):
        try:
            # Try UWC first
            return await self.uwc_client.transcribe_audio(audio_url)
        except UWCServiceError:
            # Fallback to Deepgram
            logger.warning("UWC ASR failed, falling back to Deepgram")
            return await self.deepgram_client.transcribe(audio_url)
```

## 📈 **Performance Expectations**

### **UWC Service SLAs**
| **Service** | **Latency Target** | **Rate Limit** | **Availability** |
|-------------|-------------------|----------------|------------------|
| ASR Transcription | p50: 2s, p95: 10s | 20 req/min | 98.0% |
| RAG Queries | p50: 500ms, p95: 2s | 30 req/min | 99.0% |
| ML Analysis | p50: 5s, p95: 30s | 20 req/min | 98.0% |
| Document Processing | p50: 1s, p95: 5s | 50 req/min | 99.0% |

### **Expected Improvements**
- **Transcription Accuracy**: 95%+ (vs 90% with Deepgram)
- **Analysis Speed**: 5-30s (vs 60-120s locally)
- **RAG Quality**: Real-time streaming with better context
- **Scalability**: Auto-scaling based on demand

## 🔐 **Security & Authentication**

### **JWT Token Structure**
```json
{
  "header": {
    "alg": "RS256",
    "typ": "JWT"
  },
  "payload": {
    "user_id": "user_12345",
    "company_id": "550e8400-e29b-41d4-a716-446655440000",
    "role": "manager",
    "permissions": ["calls:read", "analytics:read", "rag:read"],
    "exp": 1640995200,
    "iat": 1640908800
  }
}
```

### **Required Headers**
- `Authorization: Bearer <jwt_token>`
- `X-Company-ID: <company_uuid>`
- `X-Request-ID: <request_uuid>`

## 🧪 **Testing Strategy**

### **Integration Testing**
1. **ASR Testing**: Test with sample audio files
2. **RAG Testing**: Test with sample queries and expected responses
3. **Document Testing**: Test document upload and processing
4. **Error Handling**: Test fallback scenarios

### **Sample Test Data**
- **Audio Files**: 3 test files (short, medium, long calls)
- **RAG Queries**: 6 sample queries with expected responses
- **Document Types**: SOP, training, reference documents

## 📋 **Implementation Checklist**

### **Week 1: Setup**
- [ ] Create UWC client service
- [ ] Set up environment configuration
- [ ] Implement JWT authentication
- [ ] Create service interfaces

### **Week 2: Core Integration**
- [ ] Integrate UWC ASR service
- [ ] Replace Deepgram calls with UWC
- [ ] Update transcription endpoints
- [ ] Test ASR integration

### **Week 3: Advanced Features**
- [ ] Integrate UWC ML Analysis
- [ ] Replace local voice intelligence
- [ ] Update call analysis endpoints
- [ ] Test ML analysis integration

### **Week 4: RAG & Documents**
- [ ] Integrate UWC RAG services
- [ ] Replace local RAG implementation
- [ ] Integrate document processing
- [ ] Test RAG and document services

### **Week 5: Testing & Optimization**
- [ ] Comprehensive integration testing
- [ ] Performance testing and optimization
- [ ] Error handling and fallback testing
- [ ] Monitoring and alerting setup

## 🚀 **Deployment Strategy**

### **Staging Deployment**
1. Deploy with UWC integration enabled
2. Test with sample data
3. Validate all endpoints
4. Performance testing

### **Production Deployment**
1. Gradual rollout with feature flags
2. Monitor UWC service performance
3. Fallback to temporary services if needed
4. Full migration once validated

## 📊 **Success Metrics**

### **Technical Metrics**
- **Integration Success Rate**: >95%
- **Performance Improvement**: 50%+ faster processing
- **Error Rate**: <2% for UWC services
- **Fallback Usage**: <5% of requests

### **Business Metrics**
- **User Satisfaction**: Improved RAG responses
- **Processing Speed**: Faster call analysis
- **Accuracy**: Better transcription and analysis
- **Scalability**: Handle increased load

## 🔄 **Rollback Plan**

### **Immediate Rollback**
- Feature flag to disable UWC integration
- Automatic fallback to temporary services
- Database rollback if needed

### **Partial Rollback**
- Disable specific UWC services
- Keep working services enabled
- Gradual re-enablement after fixes

## 📞 **Support & Monitoring**

### **UWC Service Monitoring**
- Health checks for all UWC endpoints
- Performance metrics tracking
- Error rate monitoring
- SLA compliance tracking

### **Support Contacts**
- **UWC Support**: Primary contact for service issues
- **Otto Engineering**: Secondary support for integration issues
- **Escalation**: Senior engineering for critical issues

---

**Status**: Ready for Implementation  
**Timeline**: 5 weeks  
**Priority**: High  
**Dependencies**: UWC service availability, staging environment setup
