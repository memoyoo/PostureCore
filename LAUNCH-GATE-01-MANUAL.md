# Launch Gate 01 - Manual Device Acceptance

Run this on a physical device (iOS preferred first, then Android if available).

## Setup

1. Start dev server:
   - cmd: `cd /d C:\Users\memom\Projects\looksmaxx && set "EXPO_NO_METRO_WORKSPACE_ROOT=true" && npx expo start -c --port 8082`
2. Open app fresh install (or clear app data).
3. Ensure network is ON for first run.

## Test Cases

Mark each as PASS/FAIL.

### A. Onboarding Flow

- [ ] A1 PASS/FAIL - Welcome -> goals requires at least one goal.
- [ ] A2 PASS/FAIL - Face scan step allows scan OR skip, no crash.
- [ ] A3 PASS/FAIL - Profile questions enforce selection (timeline, constraints, lifestyle, routine style, priority bias) with "Prefer not to say" accepted.
- [ ] A4 PASS/FAIL - Progress bar/step label updates correctly through all steps.

### B. Face Scan Reliability

- [ ] B1 PASS/FAIL - Live scan succeeds OR safely falls back to estimate mode.
- [ ] B2 PASS/FAIL - No hard-block/stuck processing state after capture.
- [ ] B3 PASS/FAIL - Result screen appears and can continue onboarding.
- [ ] B4 PASS/FAIL - Repeating scan from Settings works.

### C. Free vs Pro Gating

- [ ] C1 PASS/FAIL - Free user sees overview + top priorities.
- [ ] C2 PASS/FAIL - Deep cards are soft-locked and tapping lock goes to paywall.
- [ ] C3 PASS/FAIL - If Pro enabled in dev, deep cards unlock correctly.

### D. Settings + Personalization Integrity

- [ ] D1 PASS/FAIL - Profile Fit chips update and persist after app restart.
- [ ] D2 PASS/FAIL - Daily Protocol updates reason text after profile changes.
- [ ] D3 PASS/FAIL - "Clear Scan + Profile Link" clears scan state and linkage.

### E. Paywall + Legal

- [ ] E1 PASS/FAIL - If billing disabled, CTA is disabled with clear messaging.
- [ ] E2 PASS/FAIL - Terms and Privacy links open successfully.
- [ ] E3 PASS/FAIL - "Manage Subscriptions" opens platform subscription page.

## Failure Logging Template

Use this exact format for each failure:

`[CASE_ID] - expected: <expected behavior> | actual: <actual behavior> | device: <model/os> | screenshot: <yes/no>`

Example:

`[B2] - expected: processing clears after 3s | actual: spinner stuck indefinitely | device: iPhone 14 iOS 18.1 | screenshot: yes`
