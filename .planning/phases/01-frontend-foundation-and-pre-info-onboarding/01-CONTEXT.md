# Phase 1 Context — Frontend Foundation, App Info & Pre-Info Onboarding

**Phase:** 01  
**Locked Decisions:**
1. **Frontend Framework:** React Native with TypeScript (`mobile/` directory at repo root, Expo Prebuild with dev-client / EAS or bare RN CLI ready for native SQLite & Firebase).
2. **UI Theme & Visual Spec:** Match the 4 reference screens in [`docs/assets/`](file:///k:/Coding%20Projects/sakhihcare/docs/assets/):
   - Background: `#0B0B1E`
   - Card Surface: `#16162E`
   - Primary CTA: `#6370F0` (pill-shaped, `minHeight: 52`)
   - Accent / Checkmark: `#FF4D8D`
   - Secondary Text: `#8E92B2`
   - Stepper / Calendar / Radio toggles with `48dp+` touch targets.
3. **Localization:** `i18next` + `react-i18next` supporting `en`, `hi`, `mr` from Day 1, persisting selected language in local SQLite `app_settings` + AsyncStorage.
4. **Local Store:** SQLite is the single local source of truth. Every entity uses `UUIDv4`, `updated_at` (ISO-8601 UTC), and `sync_status` (`pending` | `synced` | `error`).
5. **Pre-Info Clinical Data Integrity:**
   - `"Don't know - let the app adjust"` sets visual defaults (`5` days period duration, `28` days cycle length) **AND** records `period_duration_is_default = 1` / `cycle_length_is_default = 1`.
   - `"I don't remember"` on LMP sets `lmp_date = NULL` and `lmp_unknown = 1` (never fabricates a date).
   - `"Has not started yet (Pre-menarche)"` on Step 1 sets `menarche_started = 0` and skips Steps 2 & 3 directly to Step 4 (`You're all set!`).
6. **Auth Entry Behavior:** Returning users with a cached Firebase Auth session skip `Language Selection` & `Welcome` and unlock locally via PIN/biometric. Newly registered `Teacher` / `Healthcare Worker` accounts enter `pending_approval` state.
7. **Scope Fence (Deferred to Later Phases):** Full Teacher screening wizard (Phase 2), On-device ML inference & PDF export (Phase 3), live Firestore sync & Healthcare/Student full dashboards (Phase 4), `Know More` RAG/LLM (Phase 5).
