# Otto RBAC System — Complete Specification

**Project**: OttoAI Platform  
**Date**: October 8, 2025  
**Version**: 1.0  
**Author**: Lead Systems Architect

---

## 🎯 **PURPOSE OF THIS DOCUMENT**

This document defines the **complete role-based access control (RBAC) system** for the Otto Platform. It specifies:
1. What each role means (job function)
2. What each role can see (data visibility)
3. What each role can do (feature access)
4. What each role cannot do (restrictions)

This is the **single source of truth** for implementing RBAC across backend, frontend web, and mobile apps.

---

## 👥 **THE FOUR ROLES**

Otto has **4 distinct roles** based on job function in a home services business:

| Role | Who They Are | Primary Job | Otto Product |
|------|--------------|-------------|--------------|
| **Executive (exec)** | Business owner, VP of Sales | Company oversight, strategic decisions | Executive Web + Mobile |
| **Manager** | Sales manager, team lead | Team coaching, performance management | Executive Web + Mobile |
| **CSR** | Receptionist, inside sales | Inbound calls, scheduling, follow-ups | Receptionist Web App |
| **Rep** | Field sales rep | On-site appointments, closing deals | Sales Rep Mobile App |

---

## 🏢 **ROLE 1: EXECUTIVE (exec)**

### **Who They Are**
- **Business Owner** - Owns the roofing/HVAC/solar company
- **VP of Sales** - Oversees all sales operations
- **Executive Leadership** - Makes strategic company decisions

### **Their Primary Goals**
1. Understand company-wide performance (revenue, close rate, pipeline)
2. Identify leaks and opportunities (where money is being lost)
3. Make strategic decisions (hire more reps, change pricing, etc.)
4. Ensure compliance and data security

---

### **WHAT THEY CAN SEE** (Data Visibility)

#### **Dashboard Access** ✅ **FULL COMPANY VISIBILITY**

**Executive Web App - All Tabs**:
1. **Otto GPT (Ask Otto)**
   - Can ask **any question** about company data
   - See **all** calls, leads, appointments, transcripts
   - Get insights across **entire company**
   - Examples:
     - "Which CSR handled the most qualified leads last week?"
     - "What's our biggest objection across all reps?"
     - "Show me all calls where financing was mentioned"

2. **Receptionist Management**
   - See **all CSRs'** performance (not just one)
   - See **all** missed calls, booked/unbooked leads
   - See company-wide booking rate
   - See Otto's recommendations for all CSRs
   - Can filter by CSR to see individual performance

3. **Sales Management**
   - See **all sales reps'** performance
   - See **all** appointments (ridealongs for entire team)
   - See **all** pending follow-ups across all reps
   - See team-wide stats (win rate, objections, revenue)
   - Can drill into individual rep performance

4. **Feed (Company Social)**
   - See **all** posts from **all** reps
   - See trending leaderboard (all reps ranked)
   - See bookmarks (best examples across company)
   - Can save posts, comment on posts

5. **Conversations**
   - Can message **any** user (reps, managers, CSRs)
   - See company-wide group chat
   - Use Ask Otto to search **all** conversations

---

#### **Data Scope** ✅ **COMPANY-WIDE**

**Can Access**:
- ✅ All calls (inbound, outbound, appointments) for entire company
- ✅ All leads (qualified, unqualified, won, lost, pending)
- ✅ All transcripts (CSR calls, rep appointments, follow-ups)
- ✅ All user data (reps, managers, CSRs)
- ✅ All company settings (integrations, API keys, billing)
- ✅ All analytics (revenue, close rate, objections, coaching)
- ✅ All AI insights (Otto recommendations, coaching tips)

**Cannot Access**:
- ❌ Data from **other companies** (multi-tenant isolation)
- ❌ System-level admin functions (that's Otto internal)

---

### **WHAT THEY CAN DO** (Feature Access)

#### **Administrative Functions** ✅ **FULL CONTROL**

**Company Management**:
- ✅ Create company (initial setup)
- ✅ Update company settings (name, address, phone)
- ✅ Configure integrations (CallRail API key, Twilio, Clerk)
- ✅ Set quiet hours (no calls 9PM-8AM)
- ✅ Manage opt-out list
- ✅ Delete company (with confirmation)

**User Management**:
- ✅ Create users (managers, CSRs, reps)
- ✅ Update user details (name, email, phone, role)
- ✅ Delete users (removes from Clerk + database)
- ✅ Reset passwords
- ✅ Assign roles (promote/demote)

**Sales Rep Management**:
- ✅ Create sales reps
- ✅ Assign reps to managers
- ✅ View all rep performance metrics
- ✅ Reassign appointments
- ✅ Access all rep recordings

**CSR Management**:
- ✅ Create CSRs
- ✅ View all CSR performance metrics
- ✅ Access all CSR call logs

---

#### **Analytics & Insights** ✅ **FULL ACCESS**

**Can View**:
- ✅ Company-wide revenue, win rate, close rate
- ✅ Individual rep performance (win rate, deal size, attendance)
- ✅ Individual CSR performance (booking rate, objections overcome)
- ✅ Objection analysis (company-wide and per-rep)
- ✅ SOP compliance (which steps are being skipped)
- ✅ Otto usage stats (who's using it, who's not)
- ✅ Coaching opportunities (who needs help with what)

**Can Do**:
- ✅ Ask Otto any question about company data
- ✅ Filter analytics by date range, rep, CSR, service type
- ✅ Export reports (future feature)
- ✅ Set KPI goals and alerts (future feature)

---

#### **Coaching & Content** ✅ **FULL ACCESS**

**Can View**:
- ✅ All ridealongs (every rep's appointments)
- ✅ All feed posts (won deals shared by reps)
- ✅ All bookmarks (best examples of each sales skill)
- ✅ All transcripts (search across entire company)

**Can Do**:
- ✅ Review any appointment recording
- ✅ Leave comments on posts (coaching feedback)
- ✅ Save posts to library
- ✅ Message reps with coaching notes
- ✅ Ask Otto about any appointment ("What did this rep do well?")

---

### **WHAT THEY CANNOT DO** (Restrictions)

**System-Level Admin**:
- ❌ Cannot access Otto's backend infrastructure
- ❌ Cannot modify other companies' data (multi-tenant isolation)
- ❌ Cannot see Otto's internal system logs
- ❌ Cannot access database directly

**Data Modification Limits**:
- ⚠️ **Should be careful** when deleting data (company, users, calls)
- ⚠️ **Cannot undo** certain actions (we'll add warnings)

---

## 👔 **ROLE 2: MANAGER**

### **Who They Are**
- **Sales Manager** - Oversees a team of sales reps
- **Team Lead** - Responsible for rep coaching and performance

### **Their Primary Goals**
1. Coach reps to improve close rates
2. Review ridealongs (daily appointments)
3. Manage pending follow-ups
4. Identify coaching opportunities

---

### **WHAT THEY CAN SEE** (Data Visibility)

#### **Dashboard Access** ✅ **TEAM-WIDE VISIBILITY**

**Executive Web App - Most Tabs**:
1. **Otto GPT (Ask Otto)**
   - Can ask questions about **their team's** data
   - See **all** calls, leads, appointments for **their team**
   - Get insights for **their managed reps**
   - Examples:
     - "Which of my reps needs coaching on objection handling?"
     - "What are the most common objections my team faced this week?"
     - "Show me Bradley's best appointments"

2. **Receptionist Management** ✅ **FULL ACCESS** (if CSRs are part of their team)
   - See all CSRs' performance
   - See all missed calls, booked/unbooked leads
   - Can coach CSRs on booking improvements

3. **Sales Management** ✅ **FULL ACCESS**
   - See **all sales reps'** performance (company-wide OR just their team)
   - See **all** appointments (ridealongs for team)
   - See **all** pending follow-ups for their reps
   - See team-wide stats (win rate, objections, revenue)

4. **Feed (Company Social)** ✅ **FULL ACCESS**
   - See all posts from all reps (company-wide)
   - Comment on posts (coaching)
   - Save posts to library

5. **Conversations** ✅ **FULL ACCESS**
   - Message their reps
   - See team group chat
   - Use Ask Otto for team data

---

#### **Data Scope** ✅ **TEAM-WIDE (Their Managed Reps)**

**Can Access**:
- ✅ All calls for their managed reps
- ✅ All appointments for their managed reps
- ✅ All pending follow-ups for their managed reps
- ✅ All transcripts for their team
- ✅ Team analytics (their reps' performance)
- ✅ Company-wide analytics (for comparison, but focused on their team)

**Cannot Access**:
- ❌ Other managers' reps' data (if there are multiple managers)
- ❌ Company financial/billing data
- ❌ System integration settings (API keys, webhooks)
- ❌ Data from other companies

---

### **WHAT THEY CAN DO** (Feature Access)

#### **Team Management** ✅ **FULL TEAM CONTROL**

**Can Do**:
- ✅ Create sales reps (add new reps to their team)
- ✅ Update rep details (name, phone, email)
- ⚠️ **Cannot delete reps** (exec only)
- ✅ Assign/reassign appointments to reps
- ✅ View all rep performance metrics
- ✅ Access all rep recordings

**CSR Management** (if applicable):
- ✅ Create CSRs
- ✅ View CSR performance
- ⚠️ **Cannot delete CSRs** (exec only)

---

#### **Coaching & Review** ✅ **FULL ACCESS**

**Can Do**:
- ✅ Review all ridealongs (daily appointments)
- ✅ Leave coaching comments on appointments
- ✅ Message reps with feedback
- ✅ Ask Otto about any appointment
- ✅ View all feed posts and comment
- ✅ Save best examples to share with team

---

#### **Analytics & Insights** ✅ **FULL TEAM ANALYTICS**

**Can View**:
- ✅ Team-wide win rate, close rate, revenue
- ✅ Individual rep performance
- ✅ Objection analysis (team-wide and per-rep)
- ✅ SOP compliance (which reps skip which steps)
- ✅ Coaching opportunities
- ✅ Otto usage stats (who's using it effectively)

**Can Do**:
- ✅ Ask Otto questions about team performance
- ✅ Filter analytics by date, rep, service type
- ✅ Compare reps (leaderboards, benchmarks)

---

### **WHAT THEY CANNOT DO** (Restrictions)

**Company Administration**:
- ❌ Cannot modify company settings
- ❌ Cannot change API keys or integrations
- ❌ Cannot delete users (only create/update)
- ❌ Cannot access billing or financial settings
- ❌ Cannot modify quiet hours or opt-out lists

**Cross-Team Limits** (if multiple managers):
- ❌ Cannot manage other managers' reps
- ❌ Cannot reassign reps between managers (exec only)

---

## 📞 **ROLE 3: CSR (Customer Service Representative / Receptionist)**

### **Who They Are**
- **Receptionist** - Answers inbound calls
- **Inside Sales** - Books appointments, handles objections
- **Follow-Up Specialist** - Nurtures leads, recovers missed calls

### **Their Primary Goals**
1. Answer calls quickly and professionally
2. Book qualified appointments
3. Handle objections and overcome hesitation
4. Follow up on missed calls (Otto-assisted)

---

### **WHAT THEY CAN SEE** (Data Visibility)

#### **Dashboard Access** ✅ **COMPANY CALLS + OWN PERFORMANCE**

**Receptionist Web App - Two Tabs**:

1. **Otto GPT (Ask Otto)** ✅ **COMPANY-SCOPED**
   - Can ask questions about **company calls and leads**
   - See **all** inbound calls (not filtered to just their calls)
   - Get insights for **their own performance**
   - Examples:
     - "What should I focus on today?" (personalized to them)
     - "What are the most common objections I'm facing?"
     - "Show me leads that are ready to book"
   - **Cannot** ask about:
     - Rep appointments (that's manager/exec domain)
     - Other CSRs' performance (only their own stats)
     - Company financial data

2. **Receptionist UI** ✅ **OWN PERFORMANCE + COMPANY LEADS**
   - **Own Stats**:
     - Their booking rate (e.g., "You booked 60%, goal is 75%")
     - Their missed calls
     - Their recovery rate
     - Otto's coaching tips **for them**
   - **Company Leads**:
     - All unbooked appointments (company-wide)
     - All missed calls (company-wide)
     - Otto Teed-Up list (leads ready to book)
     - Nurture KanBan board (all leads in follow-up)
   - **Restrictions**:
     - Can only see **call intake data** (not rep appointments)
     - Can see **own performance stats** (not other CSRs')
     - Cannot see CSR-to-CSR comparisons

---

#### **Data Scope** ✅ **CALLS + LEADS (Company-Wide)**

**Can Access**:
- ✅ All inbound calls (company-wide)
- ✅ All leads (qualified, unqualified, booked, unbooked)
- ✅ All missed calls (company-wide)
- ✅ All unbooked appointments (company-wide)
- ✅ All CSR call transcripts (company-wide)
- ✅ Own performance metrics
- ✅ Otto Teed-Up list (leads warmed up by AI)

**Cannot Access**:
- ❌ Rep appointments and field sales data
- ❌ Other CSRs' individual performance stats
- ❌ Rep-to-rep coaching or comparisons
- ❌ Company financial/billing data
- ❌ User management or company settings
- ❌ Data from other companies

---

### **WHAT THEY CAN DO** (Feature Access)

#### **Call Handling** ✅ **FULL ACCESS**

**Can Do**:
- ✅ Answer inbound calls (via CallRail integration)
- ✅ Create new leads
- ✅ Update lead status (qualified, unqualified, booked, dead)
- ✅ Book appointments (assign to available rep)
- ✅ Log objections and notes
- ✅ Send follow-up texts (Otto-assisted or manual)
- ✅ Mark calls as "Otto rescued" when AI saves the lead

---

#### **Lead Management** ✅ **FULL ACCESS**

**Can Do**:
- ✅ View all company leads
- ✅ Update lead status and notes
- ✅ Use nurture KanBan (move leads between Booked/Pending/Dead)
- ✅ Filter leads by:
   - Last touched
   - Urgency
   - Reason for not booking
   - Source (call, web, text)
- ✅ Work Otto Teed-Up list (leads AI has warmed up)
- ✅ Send follow-up messages (with Otto's help)

---

#### **Ask Otto (CSR-Scoped)** ✅ **LIMITED TO THEIR JOB**

**Can Ask**:
- ✅ "What should I focus on today?" (personalized coaching)
- ✅ "What's the biggest reason calls don't get booked?" (company-wide)
- ✅ "Show me leads that are ready to book" (actionable list)
- ✅ "What objections am I struggling with?" (self-improvement)

**Cannot Ask**:
- ❌ "Show me other CSRs' performance" (not allowed)
- ❌ "What's Bradley's (rep) close rate?" (not their domain)
- ❌ Questions about rep appointments or field sales

---

### **WHAT THEY CANNOT DO** (Restrictions)

**No Administrative Functions**:
- ❌ Cannot create/delete users
- ❌ Cannot modify company settings
- ❌ Cannot access API keys or integrations
- ❌ Cannot access billing

**No Rep Domain Access**:
- ❌ Cannot view rep appointments (ridealongs)
- ❌ Cannot review rep recordings
- ❌ Cannot access rep performance metrics
- ❌ Cannot see rep follow-ups (only CSR follow-ups)

**No Cross-CSR Visibility**:
- ❌ Cannot see other CSRs' individual stats
- ❌ Cannot compare themselves to other CSRs
- ❌ Can only see **their own** coaching tips

**Data Modification Limits**:
- ⚠️ Can update leads they're working on
- ⚠️ Cannot delete calls or leads (only mark as dead)
- ⚠️ Cannot reassign booked appointments (manager/exec only)

---

## 🎒 **ROLE 4: REP (Sales Representative)**

### **Who They Are**
- **Field Sales Rep** - Goes to customer homes for appointments
- **Closer** - Sells roofing/HVAC/solar projects on-site

### **Their Primary Goals**
1. Record appointments and track outcomes
2. Get live coaching during appointments
3. Manage pending follow-ups
4. Learn from peers via Feed
5. Improve their close rate

---

### **WHAT THEY CAN SEE** (Data Visibility)

#### **Dashboard Access** ✅ **OWN DATA + COMPANY FEED**

**Sales Rep Mobile App - All Tabs**:

1. **Otto GPT (Ask Otto)** ✅ **OWN DATA + LEARNING**
   - Can ask questions about **their own** appointments
   - Can ask general sales coaching questions
   - Can search the Feed for learning examples
   - Examples:
     - "What should I say to overcome price objections?" (coaching)
     - "Show me my pending follow-ups" (own data)
     - "What did Bradley do well in his last post?" (learning)
   - **Cannot** ask:
     - "What's Cole's (other rep) close rate?" (private)
     - "Show me all company calls" (not their scope)

2. **Recording** ✅ **OWN RECORDINGS ONLY**
   - Record their own appointments
   - Review their own recordings
   - Post to Feed (optional)
   - Get AI summary and coaching

3. **Sales Stats** ✅ **OWN PERFORMANCE ONLY**
   - See **own** win rate, close rate, deal size
   - See **own** Otto usage stats
   - See **own** attendance and tardiness
   - See **own** coaching tips
   - **Cannot see**:
     - Other reps' individual stats (privacy)
     - Can see **leaderboard ranking** (1st, 2nd, 3rd) but not exact percentages

4. **Feed (Company Social)** ✅ **FULL ACCESS**
   - See all posts from all reps (company-wide)
   - See trending leaderboard (ranking only, not percentages)
   - See bookmarks (best examples)
   - Can save posts, comment, learn from peers
   - **Own Posts Section**:
     - See who viewed their posts
     - See comments on their posts
     - See engagement metrics (views, likes)

5. **Follow-Ups** ✅ **OWN FOLLOW-UPS ONLY**
   - See **their** pending leads
   - See **their** follow-up tasks
   - Use Otto to draft follow-up messages
   - **Cannot see** other reps' follow-ups

6. **Conversations** ✅ **TEAM COMMUNICATION**
   - Message other reps (peer chat)
   - Message managers (coaching requests)
   - See team group chat

---

#### **Data Scope** ✅ **OWN DATA + COMPANY LEARNING**

**Can Access**:
- ✅ **Own** calls and appointments
- ✅ **Own** pending leads and follow-ups
- ✅ **Own** performance metrics
- ✅ **Own** recordings and transcripts
- ✅ **Company-wide** Feed posts (for learning)
- ✅ **Company-wide** bookmarks (best examples)
- ✅ **Own** coaching tips and AI insights

**Cannot Access**:
- ❌ Other reps' individual performance metrics (privacy)
- ❌ Other reps' pending follow-ups (privacy)
- ❌ Other reps' private recordings (unless posted to Feed)
- ❌ CSR call intake data (not their job)
- ❌ Company settings or admin functions
- ❌ Data from other companies

---

### **WHAT THEY CAN DO** (Feature Access)

#### **Appointment Management** ✅ **OWN APPOINTMENTS**

**Can Do**:
- ✅ Record appointments (audio recording)
- ✅ Mark outcome (Won, Pending, Dead)
- ✅ Post to Feed (share with team)
- ✅ Review own recordings
- ✅ Get AI summary and coaching
- ✅ Ask Otto questions about their appointment

---

#### **Follow-Up Management** ✅ **OWN FOLLOW-UPS**

**Can Do**:
- ✅ View their pending follow-ups
- ✅ Call leads from follow-up list
- ✅ Text leads (with Otto's AI-drafted messages)
- ✅ Mark follow-ups complete
- ✅ Update lead status (sold, pending, dead)
- ✅ Log objections and notes

---

#### **Learning & Coaching** ✅ **FULL FEED ACCESS**

**Can Do**:
- ✅ Browse Feed (see all company posts)
- ✅ Save posts to personal library
- ✅ Comment on peers' posts
- ✅ Ask Otto about any posted appointment
- ✅ Filter by bookmarks (objection handling, closing, etc.)
- ✅ Learn from top performers

---

#### **Ask Otto (Rep-Scoped)** ✅ **OWN DATA + COACHING**

**Can Ask**:
- ✅ "What should I improve?" (personal coaching)
- ✅ "Show me my pending follow-ups" (own data)
- ✅ "How do I overcome 'need to get other quotes'?" (coaching)
- ✅ "What did I do well in my last appointment?" (self-review)

**Cannot Ask**:
- ❌ "What's Nick's (other rep) close rate?" (privacy)
- ❌ "Show me all company calls" (not their scope)

---

### **WHAT THEY CANNOT DO** (Restrictions)

**No Admin Functions**:
- ❌ Cannot create/delete users
- ❌ Cannot modify company settings
- ❌ Cannot access API keys or integrations
- ❌ Cannot assign appointments to other reps

**No Cross-Rep Access**:
- ❌ Cannot view other reps' private stats
- ❌ Cannot see other reps' pending follow-ups
- ❌ Cannot access other reps' un-posted recordings
- ❌ Can see **leaderboard ranking** but not exact stats

**No CSR Domain Access**:
- ❌ Cannot view CSR call intake
- ❌ Cannot access missed call nurture board
- ❌ Cannot see unbooked appointments list (CSR domain)

---

## 📊 **ROLE COMPARISON MATRIX**

### **Data Visibility**

| Data Type | Exec | Manager | CSR | Rep |
|-----------|------|---------|-----|-----|
| **Company Settings** | ✅ Full | ❌ No | ❌ No | ❌ No |
| **All Users** | ✅ All | ✅ Team | ❌ No | ❌ No |
| **All Calls** | ✅ All | ✅ Team | ✅ Inbound Only | ❌ Own Only |
| **All Leads** | ✅ All | ✅ Team | ✅ All | ❌ Own Only |
| **All Appointments** | ✅ All | ✅ Team | ❌ No | ❌ Own Only |
| **All Transcripts** | ✅ All | ✅ Team | ✅ CSR Calls | ❌ Own Only |
| **Rep Performance** | ✅ All | ✅ Team | ❌ No | ✅ Own Only |
| **CSR Performance** | ✅ All | ✅ All | ✅ Own Only | ❌ No |
| **Company Analytics** | ✅ Full | ✅ Team | ⚠️ Limited | ⚠️ Own Only |
| **Feed Posts** | ✅ All | ✅ All | ❌ No | ✅ All |
| **Leaderboards** | ✅ Full Stats | ✅ Full Stats | ❌ No | ✅ Ranking Only |

---

### **Feature Access**

| Feature | Exec | Manager | CSR | Rep |
|---------|------|---------|-----|-----|
| **Create Users** | ✅ All | ✅ Reps/CSRs | ❌ No | ❌ No |
| **Delete Users** | ✅ Yes | ❌ No | ❌ No | ❌ No |
| **Update Company** | ✅ Yes | ❌ No | ❌ No | ❌ No |
| **Assign Appointments** | ✅ Yes | ✅ Yes | ✅ Yes | ❌ No |
| **Review Ridealongs** | ✅ All | ✅ Team | ❌ No | ✅ Own |
| **Access All Recordings** | ✅ All | ✅ Team | ❌ No | ❌ Own |
| **View Feed** | ✅ Yes | ✅ Yes | ❌ No | ✅ Yes |
| **Post to Feed** | ❌ No | ❌ No | ❌ No | ✅ Yes |
| **Ask Otto** | ✅ Company | ✅ Team | ✅ CSR Domain | ✅ Own Data |
| **Send Follow-Ups** | ✅ All | ✅ Team | ✅ CSR Leads | ✅ Own Leads |
| **Modify Settings** | ✅ Yes | ❌ No | ❌ No | ❌ No |

---

## 🎯 **USE CASE SCENARIOS**

### **Scenario 1: New Lead Calls In**

**CSR (Jayda)**:
1. ✅ Answers call (sees caller ID, call history)
2. ✅ Qualifies lead (asks questions per script)
3. ✅ Books appointment (assigns to available rep)
4. ✅ Logs objections if any
5. ✅ If missed call → Otto follows up automatically
6. ❌ **Cannot** access rep's appointment recordings

**Manager (Bradley)**:
1. ✅ Sees new booked appointment in ridealongs
2. ✅ Can reassign if rep is unavailable
3. ✅ Reviews CSR call log to ensure proper qualification
4. ✅ Can message CSR with coaching if script not followed

**Exec**:
1. ✅ Sees company-wide booking rate update
2. ✅ Can ask Otto "Why didn't this lead book?" if unbooked
3. ✅ Sees Otto insights if lead was recoverable

**Rep (Cole)**:
1. ✅ Gets notification "New appointment assigned"
2. ✅ Can view lead details (name, address, objections)
3. ✅ Can review CSR call transcript for context
4. ❌ **Cannot** see other reps' appointments

---

### **Scenario 2: Rep Records Appointment**

**Rep (Cole)**:
1. ✅ Starts recording in mobile app
2. ✅ Appointment concludes → marks as Won/Lost
3. ✅ Gets AI summary and coaching
4. ✅ **Chooses** to post to Feed or keep private
5. ✅ If posted → all reps can see and learn

**Manager (Bradley)**:
1. ✅ Sees recording in ridealongs (must review)
2. ✅ Gets AI summary automatically
3. ✅ Can ask Otto "What did Cole do well?"
4. ✅ Leaves coaching comment for Cole
5. ✅ If deal is Pending → appears in follow-ups list

**Other Reps**:
1. ✅ If posted to Feed → can watch and learn
2. ✅ Can comment "Great job handling that objection!"
3. ✅ Can save to personal library
4. ❌ **Cannot** see if Cole chose not to post

**Exec**:
1. ✅ Sees all ridealongs (all reps)
2. ✅ Sees company-wide close rate update
3. ✅ Can drill into Cole's appointment if needed

---

### **Scenario 3: Ask Otto Query**

**Exec asks**: *"Which CSR handled the most qualified leads last week?"*
- ✅ **Allowed** - Exec can see all CSR performance
- ✅ **Returns**: "Jayda handled 42 qualified leads (highest)" with citations

**Manager asks**: *"Which of my reps needs coaching on objection handling?"*
- ✅ **Allowed** - Manager can see their team's performance
- ✅ **Returns**: "Cole missed objection handling in 8/10 appointments" with examples

**CSR asks**: *"What's the biggest reason I'm not booking appointments?"*
- ✅ **Allowed** - CSR can see their own performance
- ✅ **Returns**: "You're answering calls too late (avg 5 rings). Faster response = higher booking."

**CSR asks**: *"What's Jayda's (other CSR) booking rate?"*
- ❌ **BLOCKED** - CSRs cannot see other CSRs' stats
- ❌ **Returns**: "Access denied. You can only view your own performance metrics."

**Rep asks**: *"What should I improve?"*
- ✅ **Allowed** - Rep can see own coaching
- ✅ **Returns**: "You missed setting agenda in 3/5 appointments. Review 'Agenda Mastery' in Bookmarks."

**Rep asks**: *"What's Nick's (other rep) close rate?"*
- ❌ **BLOCKED** - Reps cannot see other reps' private stats
- ❌ **Returns**: "Access denied. You can view leaderboard rankings but not individual stats."

---

## 🎨 **VISUAL ROLE HIERARCHY**

```
┌─────────────────────────────────────────────────────────────┐
│                      EXECUTIVE (exec)                        │
│  ✅ Full company visibility                                 │
│  ✅ All administrative functions                            │
│  ✅ Create/delete users, modify settings                    │
│  ✅ Access ALL data (CSR, Manager, Rep)                     │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ Can create/manage
                              ▼
        ┌────────────────────────────────────────┐
        │          MANAGER                        │
        │  ✅ Team-wide visibility                │
        │  ✅ Create reps/CSRs (not delete)       │
        │  ✅ Coach and review team               │
        │  ✅ Access team data only               │
        │  ❌ Cannot modify company settings      │
        └────────────────────────────────────────┘
                              │
                              │ Manages
                ┌─────────────┴──────────────┐
                ▼                            ▼
    ┌──────────────────────┐    ┌──────────────────────┐
    │        CSR           │    │        REP           │
    │  ✅ Inbound calls     │    │  ✅ Own appointments │
    │  ✅ Lead booking      │    │  ✅ Own follow-ups   │
    │  ✅ Own stats         │    │  ✅ Own stats        │
    │  ✅ Company leads     │    │  ✅ Feed (learning)  │
    │  ❌ Rep appointments  │    │  ❌ Others' data     │
    │  ❌ Other CSRs stats  │    │  ❌ CSR domain       │
    └──────────────────────┘    └──────────────────────┘
```

---

## 🔒 **PRIVACY & ISOLATION RULES**

### **Individual Privacy (Peer-to-Peer)**

**Reps Cannot See Other Reps**:
- ❌ Individual close rates (only leaderboard ranking)
- ❌ Pending follow-ups (privacy)
- ❌ Un-posted recordings (privacy)
- ❌ Coaching tips (privacy)
- ✅ **Can see** posted Feed content (public sharing)

**CSRs Cannot See Other CSRs**:
- ❌ Individual booking rates (privacy)
- ❌ Otto coaching tips (privacy)
- ❌ Personal performance metrics (privacy)
- ✅ **Can see** company-wide lead lists (shared work)

**Why**: Encourages sharing without exposing private coaching or weaknesses

---

### **Multi-Tenant Isolation (Company-to-Company)**

**NO ROLE Can See Other Companies**:
- ❌ Even execs cannot access other companies' data
- ❌ Database queries auto-filter by `company_id`
- ❌ JWT token validates tenant_id on every request
- ❌ Ask Otto queries are scoped to user's company only

**Why**: Legal requirement, data security, competitive protection

---

## 🎓 **ROLE DEFINITIONS (Final Summary)**

### **EXECUTIVE (exec)**
- **Access**: Everything in their company
- **Visibility**: Company-wide (all reps, all CSRs, all data)
- **Control**: Full administrative control
- **Restrictions**: Cannot access other companies

### **MANAGER**
- **Access**: Their team's data
- **Visibility**: Team-wide (their managed reps and CSRs)
- **Control**: Can create users, cannot delete or modify company
- **Restrictions**: Cannot access other teams' data or company settings

### **CSR**
- **Access**: Call intake and lead management
- **Visibility**: Company-wide leads, own performance stats
- **Control**: Can manage leads, book appointments, send follow-ups
- **Restrictions**: Cannot access rep appointments, other CSRs' stats, admin functions

### **REP**
- **Access**: Own appointments and follow-ups
- **Visibility**: Own data + company Feed (for learning)
- **Control**: Can record, post, manage own follow-ups
- **Restrictions**: Cannot access others' private data, CSR domain, admin functions

---

## 🚨 **IMPORTANT DESIGN DECISIONS**

### **Decision 1: Reps See Leaderboard Ranking, Not Percentages**
**Why**: Creates friendly competition without exposing exact performance numbers
**Example**: Rep sees "You're #3 out of 5" but not "Cole is at 42%, you're at 38%"

### **Decision 2: CSRs Don't See Each Other's Stats**
**Why**: Prevents comparison/competition among receptionists (not healthy for this role)
**They see**: Own stats + coaching

### **Decision 3: Feed is Public, Recordings are Private**
**Why**: Reps control what they share (opt-in transparency)
**They can**: Choose to post or keep private

### **Decision 4: Managers See Their Team, Not All Teams**
**Why**: In multi-manager companies, each manager owns their team
**Exception**: Execs see all teams

---

## 📋 **OPEN QUESTIONS FOR VALIDATION**

These need your confirmation to finalize RBAC implementation:

### **Question 1: Manager Scope**
**Current Assumption**: Managers see their own team only (if multiple managers exist)  
**Alternative**: All managers see all reps (company-wide)  
**Your Decision**: ?

### **Question 2: CSR Cross-Visibility**
**Current Assumption**: CSRs cannot see other CSRs' individual stats  
**Alternative**: CSRs can see each other's stats (for comparison)  
**Your Decision**: ?

### **Question 3: Rep Leaderboard**
**Current Assumption**: Reps see ranking (1st, 2nd, 3rd) but not exact percentages  
**Alternative**: Reps see full stats for all reps (complete transparency)  
**Your Decision**: ?

### **Question 4: Analytics Access**
**Current Assumption**:
- Exec: Company-wide analytics
- Manager: Team analytics
- CSR: Own stats + company lead lists
- Rep: Own stats only

**Your Decision**: Does this match your vision?

### **Question 5: User Deletion**
**Current Assumption**: Only execs can delete users (managers can create/update)  
**Alternative**: Managers can delete reps they manage  
**Your Decision**: ?

---

## ✅ **NEXT STEPS**

1. **Review this specification** - Confirm it matches your vision
2. **Answer open questions** - So we can finalize RBAC decorators
3. **Approve for implementation** - Then we apply to all remaining endpoints

Once approved, I'll update the RBAC decorators to **exactly match this specification**.

---

**Status**: ✅ **Draft Specification - Awaiting Your Approval**  
**Purpose**: Ensure RBAC matches your business model and product vision  
**Next**: Your feedback → Finalize → Implement → Test


