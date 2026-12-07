# Phase 1 Specification — Falsifiable Acceptance Criteria

## Boundaries
- **In Scope:** React Native TS scaffold, dark-navy theme system, `EN`/`HI`/`MR` translations, Splash + Session Check + Language + Welcome (`App Info`) + Login/Register UI shell, SQLite schema initialization & CRUD helpers for baseline menstrual records, and the 4 Pre-Info onboarding screens (`P1–P4`).
- **Out of Scope:** Anemia symptom/diet/Hb screening wizard, ML prediction engine, PDF report generation, live Firebase Firestore sync calls, RAG/LLM `Know More` backend.

## Acceptance Criteria
1. **AC-01 (Launch & Session Gate):** Launching the app shows `Splash` (`SakhiCare` logo, title, tagline), checks local `app_settings` and cached session state:
   - First-time user → `Language Selection` (`EN`/`HI`/`MR`) → `Welcome` (App Info + `Login` / `Register`).
   - Returning user with saved session → skips onboarding and routes to local unlock / role placeholder dashboard.
2. **AC-02 (Localization):** Selecting `English`, `हिन्दी`, or `मराठी` immediately updates all UI text across `Welcome`, `Auth`, and `Pre-Info P1–P4`, and survives app restart via SQLite `app_settings`.
3. **AC-03 (SQLite Schema & Persistence):** App startup initializes SQLite tables (`app_settings`, `user_session`, `students`, `menstrual_baselines`, `screenings`, `followups`, `sync_outbox`, `audit_logs`) without errors on Android.
4. **AC-04 (Pre-Info Step 1 — Period Duration):** Stepper bounds enforced at `1..15` days (default `5`). Tapping `"Don't know - let the app adjust"` sets `period_duration_is_default = true`. Tapping `"Has not started yet (Pre-menarche)"` sets `menarche_started = false` and jumps straight to `P4`.
5. **AC-05 (Pre-Info Step 2 — Cycle Length):** Stepper bounds enforced at `15..60` days (default `28`). Tapping `"Don't know - let the app adjust"` sets `cycle_length_is_default = true`.
6. **AC-06 (Pre-Info Step 3 — Last Period Date):** Calendar disables future dates (`> Today`). `Continue` stays disabled until either a past/today date is selected OR `"I don't remember"` (`lmp_unknown = true`, `lmp_date = null`) is checked.
7. **AC-07 (Pre-Info Step 4 — Save & Outbox):** Tapping `"Start tracking"` on `You're all set!` writes a `UUIDv4` row to `menstrual_baselines` and an enqueue entry to `sync_outbox` (`sync_status = 'pending'`), verifiable by querying SQLite after restart.
