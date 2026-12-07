# SakhiCare — GSD Project State

**Last Updated:** 2026-12-07T22:52:00+05:30  
**Current Phase:** `01` — Frontend Foundation, App Info & Pre-Info Onboarding  
**Phase Status:** `PLANNED` (Ready for execution via `/gsd-execute-phase 1`)  
**Progress:** `0 / 5` phases executed (`Phase 1` planned across 3 waves)

---

## Active Plan Tracker — Phase 1

| Plan | Wave | Title | Status | Requirements |
| :--- | :---: | :--- | :---: | :--- |
| [01-01-PLAN.md](file:///k:/Coding%20Projects/sakhihcare/.planning/phases/01-frontend-foundation-and-pre-info-onboarding/01-01-PLAN.md) | 1 | React Native TS Scaffold, Theme System & EN/HI/MR i18n | `PENDING` | `FOUND-01`, `FOUND-02` |
| [01-02-PLAN.md](file:///k:/Coding%20Projects/sakhihcare/.planning/phases/01-frontend-foundation-and-pre-info-onboarding/01-02-PLAN.md) | 2 | Local SQLite Schema, Persistence Layer & Zustand Store | `PENDING` | `DB-01` |
| [01-03-PLAN.md](file:///k:/Coding%20Projects/sakhihcare/.planning/phases/01-frontend-foundation-and-pre-info-onboarding/01-03-PLAN.md) | 3 | App Entry, Role Auth Shell & 4-Step Pre-Info Screens | `PENDING` | `FOUND-03`, `FOUND-04`, `PRE-01..04` |

---

## Locked Architectural Decisions
- **Mobile Frontend:** React Native (TypeScript)
- **Local Store:** SQLite (single source of truth; UUIDv4 keys, `sync_status`, `updated_at`, SQLCipher target)
- **Cloud Sync & Auth:** Firebase Auth + Cloud Firestore (two-way outbox sync scoped by role/school)
- **On-Device AI & PDF:** Local ML tree inference & HTML-to-PDF (`expo-print` / `react-native-html-to-pdf`), never backend-dependent
- **Pre-Info Safeguards:** `*_is_default`, `lmp_unknown`, and `menarche_started` flags preserved in SQLite

## Open Decisions Before Phase 1 Execution (`01-01`) & Phase 3 (`ML-01`)
1. **React Native Toolchain:** Expo (Prebuild / Dev Client) vs. Bare React Native CLI.
2. **Final ML Model (for Phase 3):** `XGBoost` vs. `Random Forest` (and syncing docs `Synopsis.pdf` / `Project_Report_Revised (1).pdf`).

## Next Action
Run `/gsd-execute-phase 1` (or ask to execute Wave 1 `01-01-PLAN.md` in `mobile/`).
