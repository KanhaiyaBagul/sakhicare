# SakhiCare — Project Context

**Project Title:** SakhiCare: AI-Based Offline Menstrual Health & Anemia Risk Monitoring  
**Workspace:** `k:/Coding Projects/sakhihcare`  
**Status:** Phase 1 Planned (Ready for Execution)

## Vision & Core Problem
Adolescent girls in rural schools (e.g., Zilla Parishad schools) face high rates of undiagnosed anemia and lack structured menstrual health tracking, while poor internet connectivity makes cloud-dependent tools unreliable. SakhiCare is an offline-first Android mobile application enabling teachers, healthcare workers, and students to maintain menstrual health records, screen for preliminary anemia risk on-device, generate local PDF reports, and optionally consult an online educational assistant.

## Locked Architecture & Technology Stack
- **Mobile Frontend:** React Native (TypeScript) — Expo (Prebuild) or React Native CLI, React Navigation (Native Stack + Bottom Tabs), Zustand, `i18next` + `react-i18next` (English, Hindi, Marathi with bundled `Noto Sans Devanagari`), `react-native-calendars`.
- **Local Store (Single Source of Truth):** Local SQLite (`expo-sqlite` / `op-sqlite` with SQLCipher encryption for minor PHI), keyed via `expo-secure-store` / Keychain. All primary keys use `UUIDv4`, with `sync_status` (`pending` | `synced` | `error`) and `updated_at`.
- **Cloud Auth & Sync:** Firebase Auth (persists offline session after first online sign-in) + Cloud Firestore with an explicit SQLite **Outbox Sync** queue (`@react-native-community/netinfo`) and strict role/school-scoped Firestore Security Rules.
- **On-Device AI Screening (100% Offline):** Trained in Python (`XGBoost` / `Random Forest`), exported to pure TypeScript decision trees (`m2cgen`) or `onnxruntime-react-native` for `< 100 ms` local inference. Missing `Hb` is never imputed or fabricated. Overlaid with deterministic clinical red-flag safety rules (`Hb < 8.0 g/dL` or severe clinical symptoms force `High Risk`).
- **On-Device PDF Generation (100% Offline):** `expo-print` / `react-native-html-to-pdf` rendering HTML/CSS + Noto Sans Devanagari locally on Android.
- **Optional `Know More` Assistant:** Bundled offline WHO/NHM educational FAQ cards (EN/HI/MR) + optional online FastAPI RAG/LLM microservice (Gemini/Gemma + FAISS) with strict PII stripping.

## Core Design Constraints & Non-Negotiables
1. **Preliminary Screening Only:** Every risk category (`Low`, `Medium`, `High`) and generated PDF report must clearly state it is a preliminary screening aid, not a medical diagnosis.
2. **No Fabricated Health Data:** Unavailable hemoglobin (`Hb`) remains `NULL`. Pre-Info `"Don't know"` defaults (`28` / `5` days) must store explicit `*_is_default` and `lmp_unknown` boolean flags; pre-menarche students skip cycle length/LMP inputs cleanly.
3. **Sync Order Guarantee:** On-device ML prediction and recommendations must complete and persist to SQLite *before* outbound Firebase sync runs. `screenings` and `followups` are append-only.
4. **Role & School Isolation:** Teachers and Healthcare Workers register into `pending_approval` until Admin assigns `schoolId` and `assignedClasses` / `assignedSchools`.
5. **Reference Specs:** [TECH_STACK.md](file:///k:/Coding%20Projects/sakhihcare/docs/TECH_STACK.md) and [APP_SCREENS_AND_PRE_INFO.md](file:///k:/Coding%20Projects/sakhihcare/docs/APP_SCREENS_AND_PRE_INFO.md).
