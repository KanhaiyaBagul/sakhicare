# SakhiCare — Scoped Requirements

## Phase 1: Frontend Foundation, App Info & Pre-Info Onboarding
- **FOUND-01:** Initialize React Native (TypeScript) Android-first app shell with dark-navy design system (`#0B0B1E` background, `#16162E` cards, `#6370F0` CTA, `#FF4D8D` pink accents) and accessible `48dp+` touch targets.
- **FOUND-02:** Support live multi-language localization (`English`, `Hindi`, `Marathi`) via `i18next`, persisting the chosen language locally and bundling `Noto Sans Devanagari` for clean script rendering.
- **FOUND-03:** Implement app launch sequence: Splash Screen → Cached Session Check (with offline PIN/biometric gate for returning users) → Language Selection (first launch) → Welcome Screen (`App Info` summary, `Login`, `Register`).
- **FOUND-04:** Implement Role-Based Auth & Registration UI shell (`Teacher`, `Healthcare Worker`, `Student` via claim code) backed by Firebase Auth + local session metadata, routing newly registered staff to `Pending Admin Verification` until authorized.
- **DB-01:** Initialize local SQLite database schema (`app_settings`, `user_session`, `students`, `menstrual_baselines`, `screenings`, `followups`, `sync_outbox`, `audit_logs`) using `UUIDv4` keys, `updated_at`, and `sync_status`.
- **PRE-01:** Implement Pre-Info Step 1 (`1/3`): *"How long does your period usually last?"* with `- 5 days +` stepper (`1–15`), `"Don't know - let the app adjust"` (`period_duration_is_default`), and `"Has not started yet (Pre-menarche)"` (`menarche_started = false`) shortcut.
- **PRE-02:** Implement Pre-Info Step 2 (`2/3`): *"How many days does your cycle last on average?"* with `- 28 days +` stepper (`15–60`) and `"Don't know - let the app adjust"` (`cycle_length_is_default`).
- **PRE-03:** Implement Pre-Info Step 3 (`3/3`): *"When was the start of your last period?"* with month calendar picker (`Today` marker, future dates disabled) and `"I don't remember"` (`lmp_date = null, lmp_unknown = true`).
- **PRE-04:** Implement Pre-Info Completion (`You're all set!`) screen saving the baseline profile to local SQLite (`sync_status = 'pending'`) and routing to `Start tracking` / next dashboard step.

## Phase 2: Teacher Operational Hub & Student Health Data Collection
- **TCHR-01:** Teacher Dashboard Home with KPI cards (`Total`, `Screened`, `Low`, `Medium`, `High`, `Pending Follow-ups`), class-wise filter, and sync status badge.
- **TCHR-02:** Student registry: Add New Student (`student_uuid`), search/filter, and select existing student for repeat screenings (preventing duplicate student profiles).
- **TCHR-03:** Guided Screening Wizard: Symptoms (`fatigue`, `weakness`, `dizziness`, `breathlessness`, `pallor`), Dietary/Iron intake, Medical history, and optional `Hb` (`NULL` allowed, strict numeric validation).

## Phase 3: On-Device AI Risk Prediction, Recommendations & Offline PDF
- **ML-01:** Train finalized tabular model (`XGBoost` or two-path `Random Forest` handling missing `Hb`), export to on-device TypeScript/ONNX evaluator, and run `< 100 ms` offline inference.
- **ML-02:** Enforce clinical red-flag safety floor + non-dismissible *"Preliminary screening only — not a medical diagnosis"* disclaimer, persisting predictions to SQLite *before* sync.
- **REC-01:** Generate localized (`EN`/`HI`/`MR`) diet, menstrual hygiene, and PHC referral recommendations by risk tier.
- **PDF-01:** Generate Devanagari-safe PDF health reports locally offline via `expo-print` / `react-native-html-to-pdf` with optional redacted ID-only export.

## Phase 4: Firebase Two-Way Sync, Healthcare Worker & Student Dashboards
- **SYNC-01:** Outbox-based push/pull sync between SQLite and Cloud Firestore triggered by `NetInfo`, enforcing append-only `screenings`/`followups`.
- **SYNC-02:** Firestore Security Rules + Admin approval/assignment flow (`schoolId`, `assignedClasses`, `assignedSchools`).
- **HCW-01:** Healthcare Worker Dashboard (assigned schools, High/Medium risk queue, follow-up status updates synced back to teachers).
- **STUD-01:** Student Dashboard (next predicted period window, cycle log, screening history, recommendations, reports).

## Phase 5: `Know More` Educational Assistant, Security Hardening & Verification
- **RAG-01:** Bundled offline WHO/NHM FAQ library (`EN`/`HI`/`MR`) + optional online FastAPI LLM+RAG Q&A with PII stripping and medical-advice guardrails.
- **SEC-01:** SQLCipher encryption verification, 5-minute inactivity auto-lock, offline/conflict-resolution tests, and end-to-end UAT.
