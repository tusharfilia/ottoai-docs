# Clarification: Otto vs UWC - Who Does Transcription?

**Date**: October 9, 2025  
**Issue**: Confusion about division of responsibility for transcription/analysis  
**Answer**: **There are TWO phases** - Current temporary setup vs Future UWC-powered

---

## The Confusion

**You're right to ask**: According to `Responsibilities-Otto-UWC.txt`:
- **UWC/Shunya**: Batch ASR processing (audio → transcript)
- **Otto (us)**: Raw call data, orchestration, API endpoints

**But currently the codebase**:
- Uses CallRail's built-in transcription ❓
- Uses Deepgram directly for mobile recordings ❓
- Uses OpenAI directly for extraction ❓

**Why the overlap?** → **Temporary vs Permanent Architecture**

---

## PHASE 1: Current Temporary Setup (What Exists Now)

### Why This Was Built

Before UWC integration was ready, you needed SOMETHING working to:
- Store inbound calls
- Get basic transcripts
- Extract customer data
- Build initial frontend

### Current Transcription Sources

**Source 1: CallRail** (Inbound CSR Calls)
- **Who provides**: CallRail's built-in transcription service
- **Quality**: Good enough for phone calls
- **Cost**: Included in CallRail plan
- **Integration**: Already working via webhooks
- **Storage**: `Call.transcript`

**Source 2: Deepgram** (Mobile Rep Recordings)
- **Who provides**: You call Deepgram API directly (`app/routes/mobile_routes/audio_routes.py`)
- **Quality**: Excellent with speaker diarization
- **Cost**: Your Deepgram account (pay per minute)
- **Integration**: Working via direct API calls
- **Storage**: `Call.in_person_transcript`

**Source 3: OpenAI Extraction** (Basic Data)
- **Who provides**: You call OpenAI GPT-4 directly (`app/routes/call_rail.py`)
- **Purpose**: Extract name, address, appointment date
- **Cost**: Your OpenAI account
- **Integration**: Working inline in webhook handlers
- **Storage**: `Call.name`, `Call.address`, etc.

### This Is TEMPORARY Infrastructure

**Purpose**: Get something working while waiting for UWC  
**Status**: ✅ Works fine for now  
**Problem**: You're paying for Deepgram + OpenAI directly (not cost-optimized)  
**Solution**: Migrate to UWC when ready (Phase 2)

---

## PHASE 2: Future UWC-Powered Setup (What SHOULD Happen)

### According to UWC Division of Responsibility

**UWC/Shunya Labs Should Do**:
1. ✅ **Batch ASR Processing** - Send audio → Get high-quality transcript
2. ✅ **RAG Inference** - Ask Otto intelligence
3. ✅ **ML Analysis** - Objections, coaching, SOP tracking, rehash scoring
4. ✅ **Personal Clone Training** - Voice/style modeling
5. ✅ **Follow-Up Drafts** - AI-generated messages

**Otto (Us) Should Do**:
1. ✅ **Receive inbound calls** - CallRail webhooks
2. ✅ **Store raw audio** - S3 or temporary storage
3. ✅ **Send audio to UWC** - Via API call
4. ✅ **Receive analysis back** - Via webhook
5. ✅ **Store results** - In our database
6. ✅ **Serve to frontend** - Via API endpoints

### The Proper Flow (With UWC)

```
┌─────────────────────────────────────────────────────────────────┐
│  STEP 1: Call Ingestion (Otto Only)                              │
├─────────────────────────────────────────────────────────────────┤
│  CallRail webhook → Otto receives call                           │
│  Creates Call record (no transcript yet)                         │
│  Stores: phone, company_id, timestamp                            │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│  STEP 2: Get Audio (Otto Only)                                   │
├─────────────────────────────────────────────────────────────────┤
│  CallRail: Get recording URL from their API                      │
│  Mobile: Receive audio upload from rep                           │
│  Store audio temporarily or in S3                                │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│  STEP 3: Send to UWC for Processing (Otto → UWC)                 │
├─────────────────────────────────────────────────────────────────┤
│  POST to UWC: /uwc/v1/asr/batch                                  │
│    {                                                             │
│      "audio_urls": ["s3://bucket/call_123.wav"],                 │
│      "call_id": 123,                                             │
│      "company_id": "company_abc"                                 │
│    }                                                             │
│  UWC returns: {"job_id": "uwc_job_xyz"}                          │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│  STEP 4: UWC Processes (UWC Side - NO Otto involvement)          │
├─────────────────────────────────────────────────────────────────┤
│  UWC:                                                            │
│  1. Downloads audio from S3                                      │
│  2. Transcribes with their ASR models                            │
│  3. Runs ML analysis (objections, coaching, SOP)                 │
│  4. Runs RAG indexing (adds to vector database)                  │
│  Takes 30-120 seconds                                            │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│  STEP 5: UWC Sends Results Back (UWC → Otto)                     │
├─────────────────────────────────────────────────────────────────┤
│  POST to Otto: /webhooks/uwc/asr-complete                        │
│    {                                                             │
│      "job_id": "uwc_job_xyz",                                    │
│      "call_id": 123,                                             │
│      "transcript": "Full transcript text...",                    │
│      "speaker_labels": [...],                                    │
│      "objections": ["price", "timeline"],                        │
│      "coaching_tips": [...],                                     │
│      "sop_stages": [...],                                        │
│      "rehash_score": 7.5                                         │
│    }                                                             │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│  STEP 6: Otto Stores Results (Otto Only)                         │
├─────────────────────────────────────────────────────────────────┤
│  Store in call_transcripts table:                                │
│    - transcript, speaker_labels, confidence                      │
│  Store in call_analysis table:                                   │
│    - objections, coaching, SOP, rehash_score                     │
│  Emit WebSocket event: "call_analysis_complete"                  │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│  STEP 7: Frontend Shows Results                                  │
├─────────────────────────────────────────────────────────────────┤
│  Manager sees:                                                   │
│  ✓ Full transcript                                               │
│  ✓ Objections detected: "Price objection at 2:15"               │
│  ✓ Coaching: "Set agenda earlier next time"                     │
│  ✓ SOP: Completed 6/8 steps, missed "close" and "referral"      │
│  ✓ Rehash score: 7.5/10 (worth following up)                    │
└─────────────────────────────────────────────────────────────────┘
```

---

## Current Reality vs Future State

### CURRENT (Temporary - Working Now)

**CallRail Transcription**:
- ✅ CallRail provides transcripts (their service, not UWC)
- ✅ Good enough for basic data extraction
- ✅ Free (included with CallRail)
- ⚠️ Basic quality (no speaker labels, no advanced features)

**Deepgram Transcription** (Mobile):
- ✅ You call Deepgram directly (not through UWC)
- ✅ Good quality with speaker diarization
- ⚠️ You pay Deepgram per-minute rates
- ⚠️ Not integrated with UWC's ML analysis

**OpenAI Extraction**:
- ✅ You call OpenAI GPT-4 directly
- ✅ Extracts basic info (name, address, date)
- ⚠️ You pay OpenAI per-request
- ⚠️ No advanced analysis (coaching, objections, SOP)

**Why this exists**: Built before UWC was ready, needed something working

---

### FUTURE (With UWC - Week 5+)

**UWC Handles Everything AI**:
- ✅ Transcription (better quality than CallRail)
- ✅ Speaker diarization (rep vs customer)
- ✅ Deep ML analysis (objections, coaching, SOP)
- ✅ RAG indexing (for Ask Otto)
- ✅ Personal clone training
- ✅ Follow-up draft generation

**Otto Just Orchestrates**:
- ✅ Receive call webhooks (CallRail)
- ✅ Receive audio uploads (mobile)
- ✅ Send audio to UWC: `POST /uwc/v1/asr/batch`
- ✅ Receive analysis back: Webhook `/webhooks/uwc/asr-complete`
- ✅ Store in database
- ✅ Serve to frontend

**Cost Savings**: Pay UWC (bundled pricing) instead of Deepgram + OpenAI separately

---

## Migration Path: Temporary → Permanent

### Phase A: Current (Until Week 5)

**CallRail Calls**:
```
CallRail → Transcript (CallRail's service) → Otto webhook → Store → 
OpenAI extracts basic info → Done
```

**Mobile Recordings**:
```
Rep uploads → Otto receives → Otto calls Deepgram directly → Store → Done
```

**Status**: Working, but paying for Deepgram/OpenAI directly

---

### Phase B: UWC Integration (Week 5)

**Option 1: Parallel Systems** (Recommended)
```
CallRail → Still use CallRail transcript for SPEED → Store
          └→ Also send to UWC for DEEP analysis → Get advanced insights
```

**Why**: CallRail transcript is instant, UWC takes 30-60s. Use both:
- CallRail for immediate basic data
- UWC for deep analysis (coaching, objections, SOP)

**Option 2: Full UWC** (Future optimization)
```
CallRail → Get recording URL → Send to UWC → Wait for UWC transcript → Store
```

**Why NOT yet**: Adds latency, UWC transcription takes time

---

### Phase C: Full Production (Week 8+)

**All Audio → UWC**:
```
CallRail calls: CallRail recording → UWC transcription + analysis
Mobile recordings: Rep uploads → Otto → UWC transcription + analysis
Twilio recordings: Twilio recording → UWC transcription + analysis
```

**Cost savings**: Stop paying Deepgram/OpenAI directly, use UWC's bundled service

---

## What Today's Build Actually Does

### I Built the UWC Integration Layer

**NOT**: Replace existing transcription  
**YES**: Add UWC integration layer ON TOP

**What I built**:
```python
# NEW endpoint (app/routes/analysis.py)
@router.post("/api/v1/calls/{call_id}/analyze")
async def analyze_call(call_id: int):
    """
    Send call to UWC for DEEP analysis.
    
    Current transcript can come from:
    - CallRail (already stored in Call.transcript)
    - Deepgram (already stored in Call.in_person_transcript)
    
    This endpoint:
    1. Gets audio URL or existing transcript
    2. Sends to UWC: POST /uwc/v1/asr/batch
    3. UWC does their magic (ML analysis)
    4. UWC webhook returns results
    5. We store in call_analysis table
    """
```

**Key point**: UWC integration is **OPTIONAL and ADDITIVE**
- Keep CallRail/Deepgram for basic transcription ✅
- Add UWC for advanced analysis ✅
- Gradually migrate to full UWC over time ✅

---

## Who Does What (Corrected Understanding)

### Phase 1: Current (Before UWC Integration)

| Task | Who Does It | Service | Why |
|------|-------------|---------|-----|
| **Inbound call transcription** | CallRail | CallRail's service | Fast, included |
| **Mobile recording transcription** | Otto → Deepgram | Deepgram API | Good quality |
| **Basic extraction (name, address)** | Otto → OpenAI | OpenAI GPT-4 | Quick extraction |
| **Deep analysis** | ❌ Not done | N/A | Not available yet |

**This is temporary** - Gets you operational while UWC builds out

---

### Phase 2: With UWC (Week 5+)

| Task | Who Does It | Service | Why |
|------|-------------|---------|-----|
| **Inbound call transcription** | CallRail OR UWC | CallRail (fast) OR UWC (better) | Choice |
| **Mobile recording transcription** | UWC | UWC ASR | Better quality, bundled |
| **Basic extraction** | UWC | UWC ML models | Part of analysis |
| **Deep analysis** | UWC | UWC ML models | Objections, coaching, SOP |
| **RAG/Ask Otto** | UWC | UWC RAG | Vector search, AI answers |
| **Personal Clone** | UWC | UWC Training | Voice modeling |
| **Follow-Up Drafts** | UWC | UWC Generation | AI-written messages |

**Otto's role**: Just orchestrate (send audio, receive results, store, serve to frontend)

---

## Recommended Approach

### Keep Current CallRail Transcription ✅

**Why**:
- Already working
- Fast (1-2 minutes)
- Free (included in CallRail)
- Good enough for immediate CSR needs

**When to use UWC**: For DEEP analysis only
- Send existing CallRail transcript to UWC for analysis
- UWC doesn't need to re-transcribe
- UWC just analyzes the text

**Flow**:
```
CallRail → Transcript (CallRail service) → Store in Call.transcript
                                                    ↓
                                            (Later) Send to UWC for analysis
                                                    ↓
                                            UWC analyzes text → Returns coaching/objections
                                                    ↓
                                            Store in call_analysis table
```

---

### Migrate Mobile Recordings to UWC ✅

**Current**:
```
Rep uploads audio → Otto receives → Otto calls Deepgram → Store transcript
```

**Future**:
```
Rep uploads audio → Otto receives → Otto sends to UWC → 
UWC transcribes + analyzes → Webhook back → Store everything
```

**Benefit**: Pay UWC once instead of Deepgram + OpenAI separately

---

## What Needs to Change in Week 5

### Update Analysis Endpoint to Send to UWC

**Current code I built** (app/routes/analysis.py):
```python
@router.post("/api/v1/calls/{call_id}/analyze")
async def analyze_call(call_id: int):
    # Get call
    call = db.query(Call).filter_by(call_id=call_id).first()
    
    # Send to UWC
    if settings.ENABLE_UWC_ASR:
        uwc_result = await uwc_client.submit_asr_batch(
            company_id=tenant_id,
            audio_urls=[{"url": call.audio_url, "call_id": call_id}]
        )
    else:
        # Mock for development
        return mock_response()
```

**This is CORRECT** ✅ - Sends to UWC, not Deepgram

---

### Update Mobile Recording to Use UWC (Week 5)

**Current** (app/routes/mobile_routes/audio_routes.py):
```python
async def process_audio(recording_id: str, audio_path: str, db: Session):
    # Send to Deepgram directly ← TEMPORARY
    response = await deepgram.transcription.prerecorded(source, {...})
```

**Change to** (Week 5):
```python
async def process_audio(recording_id: str, audio_path: str, db: Session):
    # Upload to S3 first
    s3_url = await storage_service.upload_file(
        file=open(audio_path, 'rb'),
        filename=f"call_{call_id}.wav",
        tenant_id=tenant_id,
        file_type="audio"
    )
    
    # Send to UWC instead of Deepgram ← NEW
    if settings.ENABLE_UWC_ASR:
        uwc_result = await uwc_client.submit_asr_batch(
            company_id=tenant_id,
            audio_urls=[{"url": s3_url, "call_id": call_id}]
        )
        # UWC will webhook back when done
    else:
        # Fall back to Deepgram (current method)
        response = await deepgram.transcription.prerecorded(...)
```

**This change happens in Week 5** - Simple 20-line modification

---

## Summary: Who Does Transcription?

### NOW (Current Temporary Setup)

**Inbound CSR Calls**: CallRail transcribes → Otto stores  
**Mobile Rep Recordings**: Otto → Deepgram → Otto stores  
**Analysis**: Otto → OpenAI (basic extraction only)

**Your involvement**: Configure CallRail webhooks (if not done)

---

### WEEK 5+ (With UWC Integration)

**Inbound CSR Calls**: Keep CallRail (fast) OR migrate to UWC (optional)  
**Mobile Rep Recordings**: Otto → UWC → Otto stores  
**Analysis**: Otto → UWC (deep analysis) → Otto stores

**Your involvement**: Just enable feature flags

---

### FINAL STATE (Month 2+, Cost-Optimized)

**All Voice**: Otto → UWC → Otto stores  
**All Analysis**: UWC handles everything  
**Otto**: Just orchestration and API serving

**Your involvement**: None (automatic)

---

## Answer to Your Question

**"Won't transcription be done by UWC/Shunya?"**

**YES** - Eventually! But:

1. **Current setup is TEMPORARY** - Uses CallRail/Deepgram while waiting for UWC
2. **Today I built the UWC integration layer** - So you CAN switch to UWC in Week 5
3. **Migration is GRADUAL** - Start with analysis, then transcription, then full replacement
4. **Your involvement**: None - We just flip feature flags in Week 5

**What I built today**:
- ✅ The endpoints that WILL send to UWC (Week 5)
- ✅ The webhooks that receive FROM UWC
- ✅ The database tables to store UWC results
- ✅ The mock support so frontend can build now

**What I did NOT build**:
- ❌ New transcription service (UWC will provide)
- ❌ Replacement for CallRail (keeping it)
- ❌ Replacement for current working pipeline

**Bottom line**: Your current voice ingestion works as-is. Today's build adds the **integration points** so UWC can enhance it in Week 5. No manual work needed from you beyond configuration.

---

**Does this clarify the transition path?**


