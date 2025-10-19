# Otto Product-to-Role Mapping

**Project**: OttoAI Platform  
**Date**: October 8, 2025  
**Purpose**: Define which products are used by which roles

---

## 🎯 **THE 4 PRODUCTS**

| Product | Tech Stack | Primary Device | Primary User Role(s) |
|---------|------------|----------------|----------------------|
| **Executive Web App** | Nuxt 3 (Vue) | Desktop/Laptop | **Exec**, **Manager** |
| **Executive Mobile App** | Expo React Native | iPhone/Android | **Exec** (optional for Manager) |
| **Receptionist Web App** | Nuxt 3 (Vue) | Desktop/Laptop | **CSR** |
| **Sales Rep Mobile App** | Expo React Native | iPhone/Android | **Rep** |

---

## 📱 **PRODUCT 1: EXECUTIVE WEB APP (Desktop)**

### **Primary Users**: **EXEC + MANAGER**

### **Platform**: Desktop/Laptop Browser (Nuxt 3)

### **Why They Use It**
- **Execs**: Get company-wide overview, make strategic decisions, review all teams
- **Managers**: Coach their team, review appointments, manage follow-ups

---

### **FEATURES BY ROLE**

#### **EXECUTIVE (exec) Access**

**Pages/Tabs**:
1. ✅ **Otto GPT** - Ask anything about company data
2. ✅ **Receptionist Management** - See **all CSRs**, company-wide booking metrics
3. ✅ **Sales Management** - See **all reps**, all ridealongs, all follow-ups
4. ✅ **Feed** - See all shared recordings (read-only, can comment)
5. ✅ **Settings** - Company configuration, user management, integrations

**Visibility**:
- ✅ Company-wide (all reps, all CSRs, all data)
- ✅ Can switch between CSRs to see individual performance
- ✅ Can switch between reps to see individual performance
- ✅ Can filter data by date, team, service type

**Can Do**:
- ✅ Create/delete users
- ✅ Modify company settings
- ✅ Review any recording
- ✅ Ask Otto any question
- ✅ Make strategic decisions based on insights

---

#### **MANAGER Access**

**Pages/Tabs**:
1. ✅ **Otto GPT** - Ask questions about their team
2. ✅ **Receptionist Management** - See CSR performance (if CSRs report to them)
3. ✅ **Sales Management** - See **their reps'** performance, ridealongs, follow-ups
4. ✅ **Feed** - See all shared recordings, leave coaching comments
5. ⚠️ **Settings** - Limited (can create users, cannot modify company settings)

**Visibility**:
- ✅ **Their team** (reps they manage)
- ⚠️ **Company-wide Feed** (for learning/coaching)
- ❌ Other managers' teams (if multiple managers)

**Can Do**:
- ✅ Create reps/CSRs
- ✅ Review team recordings
- ✅ Leave coaching comments
- ✅ Assign/reassign appointments
- ✅ Ask Otto about team performance
- ❌ Delete users (exec only)
- ❌ Modify company settings (exec only)

---

### **UI DIFFERENCES BY ROLE**

**Executive Web App - Exec View**:
```
┌─────────────────────────────────────────┐
│ Otto Logo              [Settings ⚙️]    │
├─────────────────────────────────────────┤
│                                         │
│  Tabs: [Otto GPT] [Receptionist] [Sales Management] [Feed]
│                                         │
│  Sales Management Tab:                  │
│  ├─ All Reps (company-wide dropdown)    │
│  ├─ Team Stats (ALL teams)              │
│  └─ Can switch views: All / By Manager  │
│                                         │
└─────────────────────────────────────────┘
```

**Executive Web App - Manager View**:
```
┌─────────────────────────────────────────┐
│ Otto Logo              [Profile 👤]     │
├─────────────────────────────────────────┤
│                                         │
│  Tabs: [Otto GPT] [Receptionist] [Sales Management] [Feed]
│                                         │
│  Sales Management Tab:                  │
│  ├─ My Reps (filtered to their team)    │
│  ├─ Team Stats (THEIR team only)        │
│  └─ Cannot switch to other teams        │
│                                         │
└─────────────────────────────────────────┘
```

---

## 📱 **PRODUCT 2: EXECUTIVE MOBILE APP**

### **Primary Users**: **EXEC** (optional for Manager)

### **Platform**: iPhone/Android (Expo React Native)

### **Why They Use It**
- **Execs**: On-the-go insights, alerts, quick decisions
- **Managers**: Mobile access to team data when not at desk

---

### **FEATURES BY ROLE**

#### **EXECUTIVE (exec) Access**

**Pages** (Bottom Navigation):
1. ✅ **Otto GPT** - Voice/text Ask Otto
2. ✅ **Receptionist** - CSR performance overview
3. ✅ **Sales Team** - Rep performance overview
4. ✅ **Feed** - Company social feed
5. ✅ **Conversations** - Team messaging

**Mobile-Optimized**:
- Compact KPI cards (swipeable)
- Voice Ask Otto (hands-free)
- Push notifications (alerts, emergencies)
- Quick filters (last 7 days, last 30 days)

**Visibility**:
- ✅ Same as Executive Web (company-wide)
- ✅ Mobile-optimized layouts (cards, swipes)

---

#### **MANAGER Access** (If They Use Mobile)

**Pages**:
- Same as Executive Mobile, but filtered to their team

**Use Case**:
- Review ridealongs on mobile between meetings
- Quick coaching via mobile
- Check team performance on-the-go

**Note**: Most managers use **Executive Web** (desktop). Mobile is optional convenience.

---

## 📞 **PRODUCT 3: RECEPTIONIST WEB APP**

### **Primary Users**: **CSR ONLY**

### **Platform**: Desktop/Laptop Browser (Nuxt 3)

### **Why They Use It**
- Answer inbound calls
- Book appointments
- Manage missed call recovery
- Track their booking performance

---

### **FEATURES (CSR Access ONLY)**

**Pages/Tabs**:
1. ✅ **Otto GPT** - Ask questions about calls and leads (CSR-scoped)
2. ✅ **Receptionist UI** - Their performance + company lead management

**Receptionist UI Sections**:
- **Your Stats** (personalized):
  - **Their** booking rate (not other CSRs')
  - **Their** missed calls
  - **Their** Otto coaching tips
  
- **Company Leads** (shared):
  - All unbooked appointments (company-wide)
  - All missed calls (company-wide)
  - Otto Teed-Up list (AI-warmed leads)
  - Nurture KanBan board (all leads in follow-up)
  - Top objections (company-wide)

**Otto Insights** (Personalized):
- "You answered calls too late 8 times this week" (their issue)
- "Focus on handling price objections" (their coaching)
- **NOT** "Jayda (other CSR) is doing better than you" (no comparison)

---

### **IMPORTANT: CSR CANNOT ACCESS**

**No Access To**:
- ❌ **Executive Web App** (different product)
- ❌ **Sales Rep Mobile** (different product)
- ❌ **Feed** (that's for reps only)
- ❌ Rep appointments (they hand off to reps after booking)
- ❌ Other CSRs' individual performance
- ❌ Company settings or user management

**Why**: CSRs have a **specific job** (book appointments). They don't need to see what happens after they book.

---

## 📱 **PRODUCT 4: SALES REP MOBILE APP**

### **Primary Users**: **REP ONLY**

### **Platform**: iPhone/Android (Expo React Native)

### **Why They Use It**
- Record on-site appointments
- Get live coaching during appointments
- Manage follow-ups
- Learn from peers via Feed

---

### **FEATURES (REP Access ONLY)**

**Pages** (Bottom Navigation):
1. ✅ **Otto GPT** - Ask questions about their performance and sales coaching
2. ✅ **Recording** - Record appointments, mark Won/Lost, post to Feed
3. ✅ **Sales Stats** - **Their own** performance metrics
4. ✅ **Feed** - Company social learning (Explore, Saved, My Posts)
5. ✅ **Conversations** - Team messaging

---

### **PAGE DETAILS**

#### **1. Otto GPT** (Rep-Scoped)
**Can Ask**:
- ✅ "What should I improve?" (personal coaching)
- ✅ "Show me my pending follow-ups" (own data)
- ✅ "How do I overcome 'need to think about it'?" (coaching)
- ✅ "What did I do well in my last appointment?" (self-review)

**Cannot Ask**:
- ❌ "What's Cole's close rate?" (other rep's private data)
- ❌ "Show me all company calls" (not their scope)

---

#### **2. Recording** (Own Recordings Only)
**Flow**:
1. Tap to start recording → records appointment
2. Appointment ends → mark Won/Lost/Pending
3. Get AI summary and coaching
4. **Choose**: Post to Feed or keep private
5. If posted → team can see and learn

**Privacy**:
- ✅ Rep controls what gets shared
- ✅ Un-posted recordings are **private** (only they and managers can see)

---

#### **3. Sales Stats** (Own Performance Only)
**See**:
- ✅ **Own** win rate (e.g., 42%)
- ✅ **Own** first-touch vs follow-up close rate
- ✅ **Own** average deal size
- ✅ **Own** Otto usage (hours spent reviewing, coaching)
- ✅ **Own** attendance and tardiness
- ✅ **Bookmarks** - Own scores for each sales skill (0-10)

**Cannot See**:
- ❌ Other reps' exact percentages (privacy)
- ✅ **Can see leaderboard ranking** (1st, 2nd, 3rd) - creates competition without exposing exact numbers

---

#### **4. Feed** (Company Social - Public Sharing)

**Three Tabs**:

**Explore** (Company-Wide):
- ✅ Trending Leaderboard - Circular cards ranked by close rate (1st → last)
- ✅ All posted recordings (company-wide)
- ✅ Bookmarks - Filter by sales skill (objection handling, closing, etc.)
- ✅ Click any rep's card → see their profile and posted wins

**Saved** (Personal Library):
- ✅ Posts they've saved for future review
- ✅ Personal notes on saved posts
- ✅ Watch progress tracking

**My Posts** (Own Shared Content):
- ✅ Everything they've posted
- ✅ Engagement metrics (who viewed, who liked, who commented)
- ✅ Can edit title/description
- ✅ Can remove from Feed if desired

**Social Features**:
- ✅ Comment on any post
- ✅ Like posts (🚀 button)
- ✅ Save to personal library
- ✅ Ask Otto about any posted appointment

---

#### **5. Follow-Ups** (Own Leads Only)
**See**:
- ✅ **Their** pending leads (assigned to them)
- ✅ **Their** follow-up tasks
- ✅ Lead details (name, phone, objections, last contact)

**Can Do**:
- ✅ Call leads (opens phone dialer)
- ✅ Text leads (Otto drafts message)
- ✅ Update lead status
- ✅ Mark follow-ups complete

**Cannot See**:
- ❌ Other reps' pending leads (privacy)

---

### **IMPORTANT: REP CANNOT ACCESS**

**No Access To**:
- ❌ **Executive Web App** (different product)
- ❌ **Receptionist Web App** (different product)
- ❌ CSR call intake data
- ❌ Other reps' private data (unless posted to Feed)
- ❌ Company settings or user management
- ❌ Billing or API keys

---

## 📊 **COMPLETE PRODUCT-ROLE MATRIX**

| Product | Exec | Manager | CSR | Rep | Notes |
|---------|------|---------|-----|-----|-------|
| **Executive Web** | ✅ Primary | ✅ Primary | ❌ No Access | ❌ No Access | Desktop only |
| **Executive Mobile** | ✅ Optional | ✅ Optional | ❌ No Access | ❌ No Access | On-the-go |
| **Receptionist Web** | ❌ No Access* | ❌ No Access* | ✅ Primary | ❌ No Access | CSR-specific |
| **Sales Rep Mobile** | ❌ No Access* | ❌ No Access* | ❌ No Access | ✅ Primary | Rep-specific |

**\*Exception**: Execs/Managers can **view** CSR and Rep UIs to understand the user experience, but they primarily use Executive apps.

---

## 🎨 **VISUAL PRODUCT MAPPING**

```
┌─────────────────────────────────────────────────────────────┐
│                    EXECUTIVE (exec)                          │
│                                                              │
│  Primary: 💻 Executive Web App (Desktop)                    │
│  ├─ Otto GPT → Company-wide Q&A                             │
│  ├─ Receptionist Management → All CSRs                      │
│  ├─ Sales Management → All Reps                             │
│  ├─ Feed → All shared content                               │
│  └─ Settings → Full admin control                           │
│                                                              │
│  Secondary: 📱 Executive Mobile App (Optional)              │
│  ├─ Same features as web, mobile-optimized                  │
│  └─ Use case: Quick insights on-the-go                      │
│                                                              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    MANAGER                                   │
│                                                              │
│  Primary: 💻 Executive Web App (Desktop)                    │
│  ├─ Otto GPT → Team-scoped Q&A                              │
│  ├─ Receptionist Management → CSR oversight                 │
│  ├─ Sales Management → Their team only                      │
│  ├─ Feed → All shared content (coaching)                    │
│  └─ Settings → Limited (create users only)                  │
│                                                              │
│  Secondary: 📱 Executive Mobile App (Optional)              │
│  └─ Use case: Review ridealongs on-the-go                   │
│                                                              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    CSR (Receptionist)                        │
│                                                              │
│  Primary: 💻 Receptionist Web App (Desktop)                 │
│  ├─ Otto GPT → CSR-scoped Q&A                               │
│  └─ Receptionist UI                                         │
│      ├─ Your Stats (own performance)                        │
│      ├─ Unbooked Appointments (company-wide)                │
│      ├─ Missed Calls & Recovery (company-wide)              │
│      ├─ Otto Teed-Up List (AI-warmed leads)                 │
│      └─ Nurture KanBan (all leads in follow-up)             │
│                                                              │
│  No Access: ❌ Executive apps, ❌ Rep mobile, ❌ Feed        │
│                                                              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    REP (Sales Representative)                │
│                                                              │
│  Primary: 📱 Sales Rep Mobile App (iPhone/Android)          │
│  ├─ Otto GPT → Personal coaching + sales help               │
│  ├─ Recording → Capture appointments                        │
│  ├─ Sales Stats → Own performance metrics                   │
│  ├─ Feed → Company social learning                          │
│  │   ├─ Explore (all posts)                                 │
│  │   ├─ Saved (personal library)                            │
│  │   ├─ My Posts (their shared content)                     │
│  │   └─ Bookmarks (skills: Agenda, Closing, etc.)           │
│  └─ Follow-Ups → Own pending leads                          │
│                                                              │
│  No Access: ❌ Executive apps, ❌ Receptionist app           │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 **TYPICAL USER JOURNEYS**

### **Journey 1: New Call Comes In**

**Step 1: CSR (Jayda) - Receptionist Web App**
```
Inbound call → Jayda answers on desktop
├─ Qualifies lead (asks questions)
├─ Handles objections
├─ Books appointment (assigns to Cole)
└─ Logs notes in Receptionist Web App
```

**Step 2: Manager (Bradley) - Executive Web App**
```
New appointment appears in ridealongs
├─ Reviews CSR call log
├─ Verifies qualification
└─ Can reassign if needed
```

**Step 3: Rep (Cole) - Sales Rep Mobile App**
```
Gets notification "New appointment assigned"
├─ Views lead details in Follow-Ups tab
├─ Reviews CSR call transcript for context
└─ Prepares for appointment
```

---

### **Journey 2: Rep Completes Appointment**

**Step 1: Rep (Cole) - Sales Rep Mobile App**
```
On-site at customer's home
├─ Taps "Start Recording" in Recording tab
├─ Conducts appointment
├─ Marks outcome: Won ($32,500)
├─ Gets AI summary and coaching
├─ Chooses to post to Feed
└─ Adds title: "Another Home Protected"
```

**Step 2: Manager (Bradley) - Executive Web App**
```
Recording appears in ridealongs
├─ Reviews recording
├─ Sees AI summary automatically
├─ Asks Otto "What did Cole do well?"
├─ Leaves coaching comment: "Great agenda-setting!"
└─ Marks ridealong as reviewed
```

**Step 3: Other Reps - Sales Rep Mobile App**
```
See new post in Feed (Explore tab)
├─ Watch Cole's recording
├─ See AI insights: "Cole's strength: objection handling"
├─ Save to library
├─ Comment: "Trying this on my next appointment!"
└─ Cole gets notification of engagement
```

**Step 4: Exec - Executive Web App**
```
Sees company-wide stats update
├─ Revenue: +$32,500
├─ Win rate: 35% → 36%
├─ Can ask Otto: "What contributed to this week's revenue spike?"
└─ Otto responds: "Cole closed 3 deals using financing objection handling"
```

---

### **Journey 3: Executive Reviews Performance**

**Exec - Executive Web App (Desktop)**
```
Morning routine:
├─ Opens Otto GPT tab
├─ Asks: "What should I focus on today?"
├─ Otto responds:
│   "🚨 Biggest Leak: 25 qualified leads went unbooked
│    📈 Coaching: Jayda's booking rate down 12%
│    ⚠️ Capacity: Lost 50 appointments due to availability"
│
├─ Clicks "Receptionist Management" tab
│   └─ Sees Jayda's stats, coaching opportunities
│
├─ Clicks "Sales Management" tab
│   ├─ Reviews today's ridealongs
│   ├─ Sees pending follow-ups (62 across all reps)
│   └─ Identifies: Nick and Cole have most overdue follow-ups
│
└─ Makes decision: "We need to hire 2 more reps"
```

---

## 📱 **DEVICE & ACCESS PATTERNS**

### **Desktop Users (At Office)**

**Exec**:
- Primary: Executive Web App (desktop)
- Use case: Deep analysis, strategic decisions, reviewing all data
- Time spent: 1-2 hours/day

**Manager**:
- Primary: Executive Web App (desktop)
- Use case: Review ridealongs, coach team, manage follow-ups
- Time spent: 2-4 hours/day

**CSR**:
- Primary: Receptionist Web App (desktop)
- Use case: All-day call handling, booking, follow-ups
- Time spent: 6-8 hours/day (full workday)

---

### **Mobile Users (On-The-Go)**

**Rep**:
- Primary: Sales Rep Mobile App (iPhone/Android)
- Use case: On-site recording, follow-ups between appointments, learning
- Time spent: 4-6 hours/day (during appointments + follow-up time)

**Exec (Optional)**:
- Secondary: Executive Mobile App
- Use case: Quick checks between meetings, alerts
- Time spent: 15-30 min/day (supplemental to desktop)

---

## 🎯 **PRODUCT LOGIN FLOW**

### **How Users Access Their Product**

**All Products Use Clerk Authentication**:
```
User logs in with email/password
    ↓
Clerk authenticates
    ↓
JWT token generated with:
    - user_id
    - company_id (tenant)
    - role (exec, manager, csr, rep)
    ↓
Product checks role:
    ├─ exec/manager → Redirect to Executive Web
    ├─ csr → Redirect to Receptionist Web
    └─ rep → Open Sales Rep Mobile
```

---

### **Product-Specific Login Endpoints**

**Executive Web App**:
```
URL: https://executive.otto.ai
Login: Clerk authentication
Allowed roles: exec, manager
Redirect: If CSR/Rep tries to access → "Access Denied"
```

**Receptionist Web App**:
```
URL: https://receptionist.otto.ai
Login: Clerk authentication
Allowed roles: csr
Redirect: If Exec/Manager/Rep tries to access → "Access Denied"
```

**Sales Rep Mobile App**:
```
App Store: "Otto Sales Rep"
Login: Clerk authentication
Allowed roles: rep
Redirect: If Exec/Manager/CSR tries to access → "Access Denied"
```

**Executive Mobile App** (Optional):
```
App Store: "Otto Executive"
Login: Clerk authentication
Allowed roles: exec, (manager optional)
Redirect: If CSR/Rep tries to access → "Access Denied"
```

---

## 🔐 **BACKEND RBAC ENFORCEMENT**

### **How Backend Enforces Product Separation**

**Every API Endpoint Checks**:
1. ✅ `request.state.user_role` (from JWT)
2. ✅ Validates role against `@require_role()` decorator
3. ✅ Returns 403 if unauthorized

**Example**:
```python
# app/routes/sales_rep.py
@router.get("/appointments")
@require_role("exec", "manager", "rep")  # CSRs CANNOT access
async def get_appointments(request: Request):
    if request.state.user_role == "rep":
        # Reps only see their own
        return filter_by_rep_id(request.state.user_id)
    else:
        # Exec/Manager see all (or team)
        return all_appointments()
```

---

## 📊 **SUMMARY TABLE**

| Role | Primary Product | Device | Key Features | Data Scope |
|------|----------------|--------|--------------|------------|
| **Exec** | Executive Web | Desktop | Company overview, all teams, settings | Company-wide |
| **Exec** | Executive Mobile | Mobile | Quick insights, alerts | Company-wide |
| **Manager** | Executive Web | Desktop | Team coaching, ridealongs | Team-wide |
| **Manager** | Executive Mobile | Mobile (optional) | Mobile team review | Team-wide |
| **CSR** | Receptionist Web | Desktop | Call handling, booking | Own stats + company leads |
| **Rep** | Sales Rep Mobile | Mobile | Recording, learning, follow-ups | Own data + Feed |

---

## ✅ **FINAL ANSWER: WHO USES WHAT?**

### **Simple Breakdown**

**EXECUTIVE (Business Owner)**:
- **Main**: Executive Web App (desktop) - *For strategic decisions*
- **Backup**: Executive Mobile App - *For quick checks on-the-go*

**MANAGER (Sales Manager)**:
- **Main**: Executive Web App (desktop) - *For coaching and team oversight*
- **Backup**: Executive Mobile App - *For ridealong reviews on mobile*

**CSR (Receptionist)**:
- **Only**: Receptionist Web App (desktop) - *For their full workday*

**REP (Sales Representative)**:
- **Only**: Sales Rep Mobile App - *For on-site appointments and learning*

---

## 🚨 **CRITICAL INSIGHT**

**We have 4 products but only 2 code repos**:

| Product | Codebase | Repo |
|---------|----------|------|
| Executive Web | Nuxt 3 app | `ottoai-frontend` |
| Receptionist Web | Nuxt 3 app (different pages) | `ottoai-frontend` |
| Executive Mobile | Expo app | `ottoai-mobile` |
| Sales Rep Mobile | Expo app (different screens) | `ottoai-mobile` |

**This means**:
- `ottoai-frontend` has **TWO apps**:
  - `/pages/executive/*` - For Exec/Manager
  - `/pages/receptionist/*` - For CSR
  
- `ottoai-mobile` has **TWO apps** (or one app with role-based screens):
  - Executive Mobile screens - For Exec/Manager
  - Sales Rep Mobile screens - For Rep

**Routing is controlled by role**:
```javascript
// Frontend middleware (auth.global.ts)
if (user.role === 'exec' || user.role === 'manager') {
  // Show executive pages
  navigateTo('/executive/dashboard')
} else if (user.role === 'csr') {
  // Show receptionist pages
  navigateTo('/receptionist/dashboard')
} else if (user.role === 'rep') {
  // Show error (reps use mobile only)
  navigateTo('/access-denied')
}
```

---

**Does this make sense? Any questions about who uses which product?**


