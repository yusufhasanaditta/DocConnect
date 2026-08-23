# DocConnect — A Professional Network for Doctors
### Project Flow, Feature Set & System Architecture

---

## 1. Concept Summary

**DocConnect** is a verified professional networking platform exclusively for licensed doctors and hospitals/clinics — think "LinkedIn for the medical profession," but purpose-built around credential verification, career visibility, and hospital-doctor hiring, rather than generic social networking.

Two core account types:
- **Doctor Account** — verified via BMDC (Bangladesh Medical & Dental Council) registration number
- **Hospital/Institution Account** — verified via hospital registration/trade license

The platform's unique value: it turns "who is currently available to hire" and "who is currently open to opportunities" into a live, trustworthy, searchable signal — something neither Facebook groups nor generic job boards do well for doctors.

---

## 2. User Roles

| Role | Description |
|---|---|
| **Doctor** | Individual verified medical professional |
| **Hospital Admin / HR** | Manages the hospital's official page, job posts, and doctor outreach |
| **Platform Admin** | Verifies BMDC/hospital credentials, moderates content, manages disputes |

---

## 3. Doctor Account — Core Features

### 3.1 Verified Profile
- Full name, photo, specialization, sub-specialization
- BMDC registration number (verified against BMDC database/manual admin check at signup)
- Current hospital/clinic affiliation(s) — can list multiple (e.g., "Consultant at X Hospital" + "Visiting at Y Clinic")
- Education timeline (MBBS, FCPS, MD, Fellowships) with institution names
- Years of experience, chamber/consultation info, languages spoken

### 3.2 Availability Status
A single, prominent toggle:
- 🟢 **Open to Opportunities** — actively looking, visible in hospital search
- 🟡 **Open to Locum/Part-time** — available for short-term or on-call work
- 🔵 **Currently Employed** — not looking, hidden from hospital search by default
- ⚪ **Not Specified**

### 3.3 Posts & Content
- **Case Discussions** (anonymized)
- **Medical Articles / Research shares**
- **Achievements**
- **Text/Photo updates**

### 3.4 Additional Creative Features
- **CME Credit Tracker**
- **Verified Badge**
- **Endorsements**
- **Emergency/Urgent Locum Board**

---

## 4. Hospital Account — Core Features

### 4.1 Verified Institution Profile
- Hospital name, registration number, address, departments, official logo/cover photo
- List of officially affiliated doctors

### 4.2 Job Posting
- Post open positions (specialization needed, seniority, employment type)
- Applications tracked in pipeline: **Applied → Shortlisted → Interview → Hired/Rejected**

### 4.3 Talent Discovery
- Filtered search of doctors with status "Open to Opportunities" or "Open to Locum"
- Only visible to verified hospital accounts

### 4.4 Hospital Posts
- Announcements, achievements, new department launches, health camps

---

## 5. Core User Flow

```
DOCTOR SIGNUP
   → Enter BMDC number + basic info
   → Upload BMDC certificate (auto-check + admin manual verification)
   → Verified badge granted → Profile activated
   → Set hospital affiliation, specialization, availability status
   → Can now post, connect, follow hospitals, apply to jobs

HOSPITAL SIGNUP
   → Enter registration/trade license info
   → Admin verifies → Verified badge granted
   → Add HR/admin team members
   → Post jobs / browse "Open to Opportunity" doctors
   → Message shortlisted doctors → Manage hiring pipeline

DISCOVERY LOOP
   Doctor sets status "Open to Opportunities"
        ↓
   Appears in Hospital's talent search (privacy-respecting)
        ↓
   Hospital messages doctor OR doctor applies to hospital's job post
        ↓
   Hiring pipeline tracked in-app
        ↓
   Doctor updates status to "Currently Employed" + updates affiliation
```

---

## 6. System Architecture

**Suggested stack:**
- **Frontend:** Next.js (web), React Native (mobile) — shared design system
- **Backend:** Node.js + NestJS (or Django REST)
- **Database:** PostgreSQL as source of truth; Elasticsearch for fast doctor/job search
- **Real-time:** WebSocket (Socket.io) for chat & live notifications
- **Auth:** JWT + OTP-based phone/email verification + manual BMDC document review queue
- **Storage:** AWS S3 or equivalent for certificates and media

---

## 7. Suggested Build Phases

1. **Phase 1 — Core Identity:** Doctor & Hospital signup, BMDC/license verification, profile pages
2. **Phase 2 — Feed & Posts:** Case discussions, articles, achievements, endorsements
3. **Phase 3 — Availability & Discovery:** Status toggle, hospital talent search, privacy controls
4. **Phase 4 — Hiring Pipeline:** Job posts, applications, in-app messaging, pipeline tracking
5. **Phase 5 — Extras:** CME tracker, urgent locum board, notifications, analytics for hospitals
