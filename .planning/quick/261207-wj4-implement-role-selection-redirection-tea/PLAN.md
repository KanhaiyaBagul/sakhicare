---
quick_id: 261207-wj4
slug: implement-role-selection-redirection-tea
status: in_progress
date: 2026-12-07
---

# Quick Task 261207-wj4: Role Selection Routing, Screens 6–8 & Student-Only Pre-Info (P1–P4)

## Goal
Implement:
1. **Role Selection (`5. Role Selection`)** routing directly to each role's registration screen.
2. **Teacher Registration (`6. Teacher Registration`)** matching `Screens (1).pdf`.
3. **Healthcare Registration (`7. Healthcare Registration`)** matching `Screens (1).pdf`.
4. **Student Registration (`8. Student Registration`)** matching `Screens (1).pdf`.
5. **Student-Only Pre-Info Onboarding (P1–P4)** triggered *exclusively* after Student Registration:
   - P1: Period Duration (`- 5 days +`, bounds `1..15`, `"Don't know - let the app adjust"`, optional `"Has not started yet (Pre-menarche)"`)
   - P2: Cycle Length (`- 28 days +`, bounds `15..60`, `"Don't know - let the app adjust"`)
   - P3: Last Period Start Date (month calendar with `Today` label, future dates disabled, `"I don't remember"`)
   - P4: Completion (`"You're all set!"` + `"Start tracking"` → Student Dashboard preview)
All styled in the existing **SakhiCare Berry & Blush** palette (`#B02967`, `#8A2946`, `#FFF7FA`, `#FEF1F5`, `#F0CFDB`, `#2E1724`, `#795967`) — never the dark-navy screenshot colors. No backend required; all redirections work end-to-end.
