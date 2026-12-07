# SakhiCare — Technology Stack & Offline-First Architecture

**Platform:** Android-first Mobile App (Android 8.0+)  
**Languages:** English, Hindi, Marathi  
**Core Principle:** 100% offline-capable student registration, menstrual tracking, anemia risk screening, and PDF report generation; asynchronous cloud sync and optional educational RAG/LLM when internet is available.

---

## 1. Complete Technology Stack

| Layer | Chosen Technology | Key Packages / Tools | Responsibility |
| :--- | :--- | :--- | :--- |
| **Mobile Frontend** | **React Native (TypeScript)** | Expo (Prebuild) or RN CLI, `react-navigation` (Native Stack + Bottom Tabs), `zustand` | Role-based UI, guided health/menstrual forms, dashboards, and offline indicators |
| **UI & Charts** | **React Native Paper / NativeWind** | `react-native-calendars`, `react-native-svg`, `victory-native` (or lightweight SVG charts), `lucide-react-native` | Pre-info cycle calendar, steppers, class-wise trend charts, risk badges |
| **Localization (i18n)** | **i18next** | `i18next`, `react-i18next`, bundled `Noto Sans` & `Noto Sans Devanagari` | Live switching across English, Hindi, and Marathi with clean Devanagari rendering |
| **Local Database (Source of Truth)** | **SQLite (Encrypted)** | `op-sqlite` (with SQLCipher) or `expo-sqlite` + `expo-secure-store` / `react-native-keychain` | Stores students, menstrual logs, screenings, recommendations, follow-ups, audit logs, and sync outbox |
| **Cloud Auth & Sync** | **Firebase** | `@react-native-firebase/auth`, `@react-native-firebase/firestore`, `@react-native-community/netinfo` | Initial authentication, cached offline auth session, and scoped two-way Firestore sync |
| **On-Device ML Screening** | **Offline Tree Inference** | Trained in Python (`XGBoost` / `scikit-learn`) → exported via `m2cgen` (TS decision trees) or `onnxruntime-react-native` | Runs anemia risk classification (`Low` / `Medium` / `High`) locally in `< 100 ms` with zero network |
| **On-Device PDF Reports** | **HTML-to-PDF** | `expo-print` / `react-native-html-to-pdf` + `react-native-share` | Generates Devanagari-safe PDF health reports locally offline |
| **Optional `Know More` Assistant** | **FastAPI + LLM + RAG** *(Online Only)* | Python `FastAPI`, `FAISS`, `Gemini / Gemma`, plus bundled local JSON FAQ pack for offline mode | Answers educational questions from WHO/NHM docs (PII-stripped); falls back to static offline FAQ cards |

---

## 2. Why This Architecture Works (and Rules to Follow)

### A. SQLite Is the Single Local Source of Truth (Avoid Firestore Double-Cache)
- All UI screens, dashboards, and class-wise analytics query **local SQLite** directly.
- Disable or bypass Firestore's redundant offline persistence for clinical records; instead use an explicit **Outbox Sync Pattern**:
  - Every local write generates a **UUIDv4** primary key (`student_uuid`, `screening_uuid`, `followup_uuid`), sets `updated_at`, and marks `sync_status = 'pending'`.
  - When `NetInfo` reports internet connectivity, a background sync worker pushes `pending` rows to Firestore and pulls authorized updates since `last_synced_at`.
  - **`screenings` and `followups` are append-only**—never overwrite historical screening visits during sync.

### B. Firebase Auth + Strict Firestore Security Rules
- **Offline Persistence**: Firebase Auth persists the logged-in user across app restarts without internet. Add a local 4-digit PIN / biometric lock in `expo-secure-store` / Keychain for quick offline re-entry on shared school devices.
- **Admin Gate**: Newly registered Teachers and Healthcare Workers start with `status: 'pending'` in `users/{uid}` and cannot pull/push school records until an Admin sets `status: 'active'` and assigns `schoolId` + `assignedClasses` / `assignedSchools`.
- **Firestore Collections**:
  - `users/{uid}` — role, status, `schoolId`, `assignedClasses[]`, `assignedSchools[]`
  - `schools/{schoolId}/students/{studentUuid}`
  - `schools/{schoolId}/screenings/{screeningUuid}`
  - `schools/{schoolId}/followups/{followupUuid}`

### C. On-Device ML & Clinical Safety Floor
- **No Fake Hb Values**: Missing `Hb` is never imputed or fabricated. Either use **XGBoost** (native missing-branch handling + `hb_available` boolean flag) or two separate Random Forest models (`no_hb_model` and `with_hb_model`).
- **Clinical Red-Flag Floor**: Deterministic medical safety rules run alongside the ML output (e.g., measured `Hb < 8.0 g/dL`, or severe pallor + breathlessness + heavy bleeding automatically enforces **`High Risk`**).
- **Disclaimer**: Every prediction and PDF report displays *"Preliminary screening indicator only — not a medical diagnosis."*

### D. Removed Redundancies from Older Docs
- **Dropped**: `Flutter`, `Dart`, `Drift` (incompatible with React Native), `Supabase` (replaced by Firebase), and server-side `ReportLab` (replaced by on-device `expo-print` / `react-native-html-to-pdf`).
- **Scoped Down**: `FastAPI` is **not** used for CRUD, Auth, Sync, ML screening, or PDF generation—it is strictly reserved for the optional online `Know More` RAG/LLM endpoint.
