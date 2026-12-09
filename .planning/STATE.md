# SakhiCare — GSD Project State

**Last Updated:** 2026-12-08T21:06:00+05:30  
**Current Stage:** Phase 1 + Encrypted SQLite + Firebase Auth & Two-Way Outbox Sync (`SYNC-01..02`) Complete  
**Phase Status:** `SYNC_COMPLETE` (Frontend UI + SQLite + Firebase Auth + Firestore Security Rules + NetInfo Outbox Sync verified)  
**Progress:** Core offline-first mobile app, encrypted local DB, and cloud Auth/Sync complete; ML model export (`ML-01`), PDF export (`PDF-01`), and optional online RAG (`RAG-01`) remaining

---

## 1. Phase & Plan Tracker

| Plan / Scope | Status | Notes | Requirements |
| :--- | :---: | :--- | :--- |
| [01-01-PLAN.md](file:///e:/freelancing/Freelancing-Project-2/.planning/phases/01-frontend-foundation-and-pre-info-onboarding/01-01-PLAN.md) | `DONE` | Expo SDK 58 RN TS scaffold in `mobile/`, Berry/Blush design system from `Screens (1).pdf`, `Logo.svg` vector component, and live `EN`/`HI`/`MR` `i18next` localization | `FOUND-01`, `FOUND-02` |
| [01-02-PLAN.md](file:///e:/freelancing/Freelancing-Project-2/.planning/phases/01-frontend-foundation-and-pre-info-onboarding/01-02-PLAN.md) | `DONE` | Encrypted SQLite (`expo-sqlite` + `useSQLCipher: true` + `expo-secure-store`), `PRAGMA user_version`, 10 tables, repositories, `UUIDv4`, `sync_outbox`, `audit_logs` ([01-02-SUMMARY.md](file:///e:/freelancing/Freelancing-Project-2/.planning/phases/01-frontend-foundation-and-pre-info-onboarding/01-02-SUMMARY.md)) | `DB-01` |
| [01-03-PLAN.md](file:///e:/freelancing/Freelancing-Project-2/.planning/phases/01-frontend-foundation-and-pre-info-onboarding/01-03-PLAN.md) | `DONE` | Screens 1–8 (`Splash`, `Language`, `Welcome`, `Login`, `Role Selection`, `Teacher`/`Healthcare`/`Student` Registration, `PendingApprovalScreen`) + Student-only Pre-Info P1–P4 | `FOUND-03`, `FOUND-04`, `PRE-01..04` |
| **Phase 2–5 UI Screens (9–30)** | `DONE (UI + SQLite)` | All 30 screens from `Screens (1).pdf` implemented with role bottom tabs and wired to SQLite-backed `useClinicalStore` | `TCHR-01..03`, `REC-01`, `HCW-01`, `STUD-01` |
| **Firebase Auth & Outbox Sync** | `DONE` | Firebase JS SDK (`sakhicare-a5f11`) Auth + Firestore (`memoryLocalCache`) + `@react-native-community/netinfo` + `PendingApprovalScreen` + `firestore.rules` + two-way `sync_outbox` drain & pull merge | `SYNC-01`, `SYNC-02` |
| **On-Device ML, PDF & RAG** | `PENDING` | Trained XGBoost/Random Forest tree inference (`ML-01`), `expo-print` PDF export (`PDF-01`), and online FastAPI RAG endpoint (`RAG-01`) | `ML-01..02`, `PDF-01`, `RAG-01`, `SEC-01` |

---

## 2. Quick Tasks Completed

| Quick ID | Date | Description | Summary |
| :--- | :---: | :--- | :--- |
| `261207-w4f` | 2026-12-07 | Implement Splash, Language Selection, Welcome, Login, and Role Selection screens (1–5) | [SUMMARY.md](file:///e:/freelancing/Freelancing-Project-2/.planning/quick/261207-w4f-implement-splash-language-selection-welc/SUMMARY.md) |
| `261207-wj4` | 2026-12-07 | Implement Role Selection routing, Teacher/Healthcare/Student Registration (6–8), and Student-only Pre-Info P1–P4 in Berry/Blush theme | [SUMMARY.md](file:///e:/freelancing/Freelancing-Project-2/.planning/quick/261207-wj4-implement-role-selection-redirection-tea/SUMMARY.md) |
| `261207-wvh` | 2026-12-07 | Implement remaining screens (9–30) across Teacher, Clinical Tools, Student, Healthcare Worker, and Admin journeys | [SUMMARY.md](file:///e:/freelancing/Freelancing-Project-2/.planning/quick/261207-wvh-implement-remaining-screens-9-30-across-/SUMMARY.md) |

---

## 3. Implemented Architecture (`mobile/` + `firestore.rules`)
- **Encrypted SQLite (`src/db/`):** `expo-sqlite` (`useSQLCipher: true`) + `expo-secure-store` 256-bit key + `PRAGMA user_version = 1` + `UUIDv4` + `sync_outbox` + `audit_logs`.
- **Firebase & NetInfo (`src/services/`):**
  - `firebase.ts`: Configured for project `sakhicare-a5f11` with AsyncStorage Auth persistence and Firestore `memoryLocalCache()` (preventing redundant clinical PHI double-cache).
  - `authService.ts`: Email/password login + offline cached session fallback; staff registration (`Teacher` / `Healthcare Worker`) enforces `status: 'pending'` in `users/{uid}` and routes to `PendingApprovalScreen`.
  - `syncService.ts`: Enforces Admin Approval Gate (`status === 'active'`), pushes `sync_outbox` rows to `schools/{schoolId}/...` (append-only `screenings` & `menstrual_baselines`), pulls remote updates since `last_pull_iso_at`, and subscribes to `NetInfo` reconnect events in `App.tsx`.
- **Security Rules (`firestore.rules`):** Role- and school-scoped Firestore rules enforcing `pending` initial staff status, Admin-only approval/assignment updates, and append-only `screenings`.

---

## 4. Verification Status
- `npm run typecheck` (`tsc --noEmit` in `mobile/`): **Passed** (0 errors) on `2026-12-08`.
- `npm test` (`jest` in `mobile/`): **3 / 3 suites, 14 / 14 tests passed**:
  - `mobile/__tests__/FirebaseSync.test.ts` (4 tests: staff `pending` gate blocking sync, approved two-way outbox push + remote pull merge, offline cached login + uncached rejection, offline NetInfo guard)
  - `mobile/__tests__/SqlitePersistence.test.ts` (6 tests against real in-memory SQLite via `node:sqlite`)
  - `mobile/__tests__/EntryFlow.test.tsx` (4 full end-to-end UI & navigation flow tests)

---

## 5. Next Actions
1. **Deploy Firestore Security Rules:** Deploy [firestore.rules](file:///e:/freelancing/Freelancing-Project-2/firestore.rules) to Firebase project `sakhicare-a5f11` and enable Email/Password Auth in Firebase Console.
2. **On-Device ML Screening (`ML-01..02`):** Train Python `XGBoost` / `Random Forest` model (supporting missing `Hb`) and export to pure TypeScript / ONNX evaluator.
3. **Offline PDF Generation (`PDF-01`):** Wire `expo-print` + `react-native-share` with bundled `Noto Sans Devanagari` in `HealthReportsScreen`.
4. **Online `Know More` RAG (`RAG-01`):** Connect optional FastAPI LLM+RAG microservice with PII stripping when online.
