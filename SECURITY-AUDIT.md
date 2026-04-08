# Prime Form Security & Production Readiness Audit

Date: 2026-04-01

This document reports only issues with direct evidence found in this repository.

## Part 1 — Security Audit

### 1.1 Secrets & Environment Isolation

#### Finding A: No explicit environment profile separation in build config

- Evidence: `eas.json` has build profiles but no environment scoping fields (`env`) for dev/preview/prod.
- Risk: encourages implicit local env behavior and weakens deploy-time config isolation.
- Fix:

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "env": {
        "APP_ENV": "development"
      }
    },
    "preview": {
      "distribution": "internal",
      "env": {
        "APP_ENV": "preview"
      }
    },
    "production": {
      "autoIncrement": true,
      "env": {
        "APP_ENV": "production"
      }
    }
  }
}
```

#### Verified non-findings

- No `.env*` files in project root.
- No API keys/tokens in source files under `app/`, `components/`, `stores/`, `utils/`.

---

### 1.2 Data Privacy & Biometric Handling

#### Finding B: Captured face photo URI could persist after processing failures

- Evidence: `components/FaceScanCamera.tsx` captured camera file URIs and previously did not purge temp files on all paths.
- Risk: biometric source image may remain longer than necessary on device storage.
- Fix applied:
  - Added temp file purge using `expo-file-system` in `components/FaceScanCamera.tsx`:
    - purge on success (live and estimate)
    - purge on no-face
    - purge on generic failure paths

#### Finding C: “Delete Face Scan Data” did not fully clear scan linkage in settings

- Evidence: scan records were cleared, but profile linkage state persisted in settings store.
- Risk: user intent to clear scan-derived personalization was partially unmet.
- Fix applied:
  - Added `clearFaceScanData()` in `stores/useSettingsStore.ts`.
  - Added combined clear action in `app/(tabs)/settings.tsx`.

#### Verified non-findings

- Face processing is local (`components/FaceScanWebView.tsx`, `assets/mediapipe/facemesh.html`).
- No upload endpoint for raw face images in repository.
- Privacy policy mentions on-device scan and third-party model hosting (`legal/privacy-policy.md`).

---

### 1.3 Authentication & Authorization

#### Finding D: Subscription gating is client-side only in this codebase

- Evidence:
  - entitlement state is local Zustand store: `stores/useEntitlementStore.ts`
  - premium UI logic reads `isPro` directly in client screens (`app/onboarding.tsx`, `components/FaceScanResults.tsx`, `app/(tabs)/index.tsx`)
  - no backend entitlement verification endpoint present
- Risk: no server-enforced authorization boundary exists in repo scope.
- Fix (code-level direction):
  - Add server verification endpoint and require signed entitlement token before returning premium payloads.
  - In this client-only repo, implement a strict integration boundary by replacing local override flows with remote entitlement sync when backend is added.

Minimal client hook example:

```ts
// pseudo-example integration point
// const entitlement = await fetch('/api/entitlement', { headers: { Authorization: `Bearer ${token}` } })
// setEntitlement(entitlement)
```

#### Verified non-findings

- No auth/login/session code exists to assess token expiry/refresh behavior.

---

### 1.4 Rate Limiting & Cost Protection

#### Finding E: No server/API layer exists for rate-limiting controls

- Evidence: no backend route handlers or API server code in repository.
- Risk: impossible to enforce per-user/global abuse throttling at server layer from this codebase alone.
- Fix (required architecture change):
  - Introduce API boundary for any paid external inference and enforce per-user/global quotas server-side.

---

### 1.5 Input Validation & Injection

#### Finding F: No server-side validation layer exists in repo

- Evidence: repository is app-only; no server request handlers.
- Risk: server-side validation for injection classes cannot be performed in this codebase because no server processing exists.
- Fix (required architecture change):
  - Add backend validation for all write/compute endpoints once introduced.

---

## Part 2 — Production Readiness

### 2.1 Error Handling & Degradation

#### Finding G: Async WebView asset load lacked mounted guard

- Evidence: `components/FaceScanWebView.tsx` async load path.
- Risk: state updates after unmount during quick navigation.
- Fix applied:
  - Added `isMountedRef` guard and cleanup.

#### Finding H: Paywall legal links were not actionable controls

- Evidence: plain text URL rendering in `app/paywall.tsx`.
- Risk: weak legal/accessibility UX in purchase flow.
- Fix applied:
  - Added tappable `Pressable` links using `expo-linking`.

---

### 2.2 Performance & Memory

#### Finding I: Missing cleanup for transient timeout channel in face scan UI

- Evidence: scan status timeout usage in `components/FaceScanCamera.tsx`.
- Risk: stale timeout firing after state changes.
- Fix applied:
  - Added explicit timeout refs and cleanup for transient hint timers.

---

### 2.3 State Management & Race Conditions

#### Finding J: Onboarding upsell step could show after Pro unlock in same flow

- Evidence: `app/onboarding.tsx` step rendering path.
- Risk: inconsistent state UX during rapid entitlement change.
- Fix applied:
  - Conditional rendering now shows Pro confirmation state at value bridge.

---

### 2.4 Dependency & Build Health

#### Finding K: Dependency vulnerabilities were present before remediation

- Evidence: `npm audit --json` reported vulnerabilities in transitive deps (`undici`, `tar`, `node-forge`, etc.).
- Fix applied:
  - Ran `npm audit fix`.
  - Re-ran `npm audit --json` and confirmed `0` vulnerabilities.

#### Verified non-findings

- No source map artifacts found in web export output (`dist/**/*.map` none found).

---

## Repro Evidence Commands

- `npm run audit:security` (writes `SECURITY-AUDIT-REPORT.json`)
- `npm audit --json`
- `npm run typecheck`
- `npm run check:release`
