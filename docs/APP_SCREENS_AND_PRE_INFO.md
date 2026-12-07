# SakhiCare — App Info, Feature Map & Pre-Info Onboarding Screens

This document defines the **React Native frontend structure**, **Pre-Info Menstrual Onboarding flow** (modeled on the captured reference screens in [`./assets/`](./assets/)), and **role-based feature screens**.

---

## 1. App Info & UI Theme Foundation

- **Application Name:** SakhiCare
- **Tagline:** *AI-Based Offline Menstrual Health & Anemia Risk Monitoring*
- **Target Users:** Adolescent schoolgirls (Student), School Teachers (Teacher), PHC/ASHAs/Health Staff (Healthcare Worker), System Admin (Admin)
- **Visual Direction (from reference screens):**
  - **Background:** `#0B0B1E` (Deep Night Navy) — or high-contrast accessible toggle for daylight school use
  - **Card Surface:** `#16162E` (Elevated Slate Indigo)
  - **Primary CTA:** `#6370F0` (Periwinkle Indigo, pill-shaped buttons, `minHeight: 52px`)
  - **Accent / Completion:** `#FF4D8D` (Sakhi Pink — progress checkmarks, active cycle indicators)
  - **Muted / Secondary:** `#8E92B2`
  - **Design Rules:** One primary question per screen during onboarding, large `- / +` steppers (`48dp+` touch targets), clear progress dots (`• ○ ○`), and explicit `"Don't know"` / `"Pre-menarche"` options so users never enter fake health data.

---

## 2. Pre-Info Onboarding Screens (Cycle Baseline Intake)

These 4 screens collect the baseline menstrual profile before tracking or screening begins. They are used both in **Student Onboarding** and inside the **Teacher's New Student / Baseline Health Intake** wizard.

### Screen P1: Average Period Duration (Step 1 of 3)
- **Reference:** [`pre-info-1-period-duration.jpg`](./assets/pre-info-1-period-duration.jpg)
- **Progress Indicator:** `• ○ ○`
- **Prompt:** *"How long does your period usually last?"*
- **Controls:**
  - Large tactile stepper card: **`-` `5` `days` `+`** (valid bounds: `1` to `15` days)
  - Option radio: **`Don't know - let the app adjust`** *(sets `period_duration_days = 5`, `period_duration_is_default = true`)*
  - **SakhiCare Extension:** Option radio **`Has not started yet (Pre-menarche)`** *(sets `menarche_started = false`, skips Steps 2 & 3 directly to Confirmation / Anemia Symptoms)*
  - Primary CTA: **`Continue`**

### Screen P2: Average Cycle Length (Step 2 of 3)
- **Reference:** [`pre-info-2-cycle-length.jpg`](./assets/pre-info-2-cycle-length.jpg)
- **Progress Indicator:** `○ • ○`
- **Prompt:** *"How many days does your cycle last on average?"*
- **Subtext:** *"This is the number of days from the start of one period to the start of the next."*
- **Controls:**
  - Large tactile stepper card: **`-` `28` `days` `+`** (valid bounds: `15` to `60` days)
  - Option radio: **`Don't know - let the app adjust`** *(sets `cycle_length_days = 28`, `cycle_length_is_default = true`)*
  - Primary CTA: **`Continue`**

### Screen P3: Last Period Start Date (Step 3 of 3)
- **Reference:** [`pre-info-3-last-period.jpg`](./assets/pre-info-3-last-period.jpg)
- **Progress Indicator:** `○ ○ •`
- **Prompt:** *"When was the start of your last period?"*
- **Subtext:** *"This will help us to predict your next period."*
- **Controls:**
  - Interactive Month Calendar (`react-native-calendars`) with `Today` badge and future dates disabled
  - Option radio: **`I don't remember`** *(sets `lmp_date = null`, `lmp_unknown = true` — never fabricates a date)*
  - Primary CTA: **`Continue`** (disabled until a date is picked or `"I don't remember"` is selected)

### Screen P4: Pre-Info Complete ("You're all set!")
- **Reference:** [`pre-info-4-all-set.jpg`](./assets/pre-info-4-all-set.jpg)
- **Visual:** Pink circle checkmark (`#FF4D8D`)
- **Heading:** *"You're all set!"*
- **Subtext:** *"The more cycles you log, the more accurate your predictions get."*
- **Action on Tap (`Start tracking`):**
  1. Persists baseline menstrual record to local **SQLite** with `uuid`, `updated_at`, and `sync_status = 'pending'`.
  2. Routes Student → **Student Dashboard**, or Teacher → **Symptoms, Diet & Optional Hb Screening Step**.

> [!NOTE]
> **Data Integrity Rule for ML:** Because `"Don't know"` sets `28` / `5` visually for cycle prediction, SakhiCare stores `*_is_default` and `lmp_unknown` booleans in SQLite so the anemia ML model and healthcare reviewers know which inputs are defaults vs. verified measurements.

---

## 3. Complete React Native Feature & Screen Map

### A. Entry, Auth & Offline Session Stack
1. **Splash & Session Gate**: Checks saved language (`EN`/`HI`/`MR`) and cached Firebase Auth session. If active session exists, prompts quick offline PIN/biometric unlock and goes straight to the role dashboard.
2. **Language Selection**: `English`, `हिन्दी`, `मराठी` (saved in SQLite/AsyncStorage).
3. **Welcome Screen**: App summary + `Login` / `Register`.
4. **Login Screen**: Email/ID + Password + Offline PIN setup after first online login.
5. **Registration & Role Selection**: `Teacher` (School Name, School ID, Mobile) | `Healthcare Worker` (Worker ID, PHC/Org) | `Student` (via Teacher-issued Claim Code to avoid duplicate student profiles). Staff accounts enter `Pending Admin Approval` until verified.

### B. Teacher Navigator (Primary Operational Hub — 4 Bottom Tabs)
1. **Dashboard Tab**:
   - Summary KPI cards: `Total Students`, `Screened`, `Low Risk`, `Medium Risk`, `High Risk`, `Pending Follow-ups`.
   - Class-wise trend chart & Sync status pill (`Synced` / `X Pending Offline`).
2. **Students Tab**:
   - Search & filter by class/section/risk level.
   - **Add New Student** (Name, Age, Class, Section, Parent Contact, auto-generated `student_uuid`).
   - **Student Detail** → Launches **Pre-Info Flow (P1–P4)** for baseline cycle setup OR **New Screening Wizard** (Symptoms: fatigue/weakness/dizziness/pallor + Diet/Iron intake + Optional Hb left blank if unavailable → Instant On-Device Risk Result + Personalized Recommendations + 1-Tap Offline PDF Report).
3. **Follow-ups Tab**:
   - Filtered queue of `High` and `Medium` risk students, referral status (`Pending` / `Referred to PHC` / `Completed`), and follow-up notes.
4. **Know More & Settings Tab**:
   - Offline WHO/NHM educational cards + Online LLM+RAG Q&A (when internet is available), Manual Sync button, Language switcher, Logout.

### C. Student Navigator (Simplified 4 Tabs)
1. **Home**: Next predicted period window (from P1–P3), latest screening status card, daily hygiene/nutrition tip.
2. **Cycle & Health**: View/log period dates (updates predictions & menstrual history) + Pre-Info baseline editor.
3. **Risk & Reports**: Latest preliminary anemia risk result, personalized diet/hygiene guidance, and downloadable PDF reports.
4. **Know More**: Offline educational library + online RAG/LLM Q&A in EN/HI/MR.

### D. Healthcare Worker Navigator (Monitoring & Follow-Up)
1. **Overview & Assigned Schools**: Only schools/units authorized in Firebase `users/{uid}`.
2. **High & Medium Risk Queue**: Prioritized student list synced from school teachers.
3. **Case Review & Follow-Up Logging**: View menstrual/symptom/Hb history, record clinical follow-up status & PHC referral notes (saved to SQLite → synced back to Firebase), export PDF report.
4. **Analytics & Know More**: School/unit risk breakdown and educational RAG assistant.

### E. Admin Panel (User & School Governance)
- Approve pending Teacher / Healthcare Worker registrations.
- Assign `schoolId`, `assignedClasses`, or `assignedSchools`.
- Monitor sync health and audit logs (can be a restricted Admin view or lightweight web console backed by Firebase).

---

## 4. Reference Workflow Diagram
Stored at [`./assets/master-workflow.png`](./assets/master-workflow.png) (see prior GSD audit for the 7 fixes applied on top of the draft flowchart: post-prediction sync ordering, returning-user session check, staff approval gate, existing-student re-screening, and bidirectional Firebase sync).
