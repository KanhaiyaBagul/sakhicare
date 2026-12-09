---
quick_id: 261207-w4f
slug: implement-splash-language-selection-welc
status: in_progress
date: 2026-12-07
---

# Quick Task 261207-w4f: Implement Entry Screens (1–5) Matching `Screens (1).pdf`

## Goal
Scaffold the React Native (TypeScript, Expo Prebuild-ready) mobile app in `mobile/` and implement Screens 1–5 from `Screens (1).pdf` with working client-side redirection and zero backend dependencies:
1. `SplashScreen` (Screen 1)
2. `LanguageSelectionScreen` (Screen 2)
3. `WelcomeScreen` (Screen 3)
4. `LoginScreen` (Screen 4)
5. `RoleSelectionScreen` (Screen 5)
Plus lightweight frontend-only redirection targets (`RegistrationStubScreen` for Teacher / Healthcare Worker / Student, and `RoleHomeStubScreen` for Login) so every navigation flow works end-to-end without a backend.

## Visual & Design Alignment (`Screens (1).pdf`)
- **Primary Berry / Maroon:** `#B02967` (and deep `#8A2946`)
- **Surface & Blush:** `#FFFFFF`, `#FFF7FA`, `#FEF1F5`, `#FDE6EF`, `#F0CFDB` border
- **Typography:** `#2E1724` primary text, `#795967` secondary text, `48dp+` touch targets
- **Localization:** `i18next` + `react-i18next` for `en`, `hi`, `mr` with live language switching on Screen 2

## Tasks
1. Initialize `mobile/` Expo React Native TypeScript workspace with `@react-navigation/native`, `@react-navigation/native-stack`, `zustand`, `i18next`, `react-i18next`, `lucide-react-native`, and Jest testing.
2. Create design tokens (`mobile/src/theme/tokens.ts`), reusable UI components (`StatusBarHeader`, `PrimaryButton`, `SakhiLogo`, `SelectionCard`), `i18n` (`en.json`, `hi.json`, `mr.json`), and Zustand session/navigation state (`useAppStore.ts`).
3. Build Screens 1–5 matching `Screens (1).pdf` layout, copy, and interactions, plus redirection target stubs (`RegistrationPlaceholderScreen`, `DashboardPlaceholderScreen`) with back navigation.
4. Run `npx tsc --noEmit` and Jest tests verifying rendering, i18n switching, and screen-to-screen redirections.
5. Write `SUMMARY.md` and update `.planning/STATE.md`.
