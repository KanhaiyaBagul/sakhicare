---
quick_id: 261207-w4f
slug: implement-splash-language-selection-welc
status: complete
date: 2026-12-07
---

# Quick Task 261207-w4f Summary: Entry Screens (1–5) Matching `Screens (1).pdf`

## What Was Built
- **Expo React Native TypeScript Scaffold (`mobile/`)**: Initialized Expo SDK 58 TypeScript workspace with React Navigation Native Stack, Zustand, `i18next` + `react-i18next`, `lucide-react-native`, and AsyncStorage.
- **Design System (`mobile/src/theme/tokens.ts`)**: Berry/maroon & soft-blush palette matching `Screens (1).pdf` (`#B02967` primary, `#8A2946` deep maroon, `#FFF7FA` background, `#FEF1F5` tinted cards, `#2E1724` / `#795967` typography, `52dp` accessible touch targets).
- **EN / HI / MR Localization (`mobile/src/i18n/`)**: Complete translations for English, Hindi, and Marathi with live switching and AsyncStorage persistence (`useAppStore.ts`).
- **Screens 1–5 (`mobile/src/screens/`)**:
  1. `SplashScreen.tsx` — Maroon splash with `S` emblem, tagline, `Offline` pill, `Loading` indicator, auto-redirect (1.8s) + tap-to-continue to `LanguageSelection`.
  2. `LanguageSelectionScreen.tsx` — `English` (`Default`), `हिन्दी` (`Hindi interface`), `मराठी` (`Marathi interface`) cards, device persistence note, `Continue` CTA → `Welcome`.
  3. `WelcomeScreen.tsx` — Blush `S` emblem, `Welcome to SakhiCare`, offline summary, `Login` → `Login`, `Register` → `RoleSelection`, plus quick language switch pill.
  4. `LoginScreen.tsx` — `Email or mobile` (`name@school.in`), `Password` with show/hide toggle, `Forgot password?` offline notice, validation, `New to SakhiCare? Register` link, offline login banner, and 1-tap quick demo role redirects (`Teacher`, `Health Worker`, `Student`, `Admin`).
  5. `RoleSelectionScreen.tsx` — Berry header (`Who are you?` / `Select a role to register`), `Teacher` / `Healthcare Worker` / `Student` cards, admin-only notice, `Continue` → `RegistrationStub`.
- **Frontend-Only Redirection Stubs (`mobile/src/screens/stubs/`)**:
  - `RegistrationStubScreen.tsx` & `RoleHomeStubScreen.tsx` allow testing every navigation/redirection flow without any backend.

## Verification
- `npm run typecheck` (`tsc --noEmit`): Passed with 0 errors.
- `npm test` (`jest`): 3/3 tests passed in `mobile/__tests__/EntryFlow.test.tsx`.
