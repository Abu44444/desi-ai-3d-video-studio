# MVP TEST STRATEGY & ACCEPTANCE MATRIX

**Document:** MVP Test Strategy  
**Version:** 1.0  
**Status:** APPROVED — PARTIALLY IMPLEMENTED; DEVICE TESTS PENDING

## 1. TESTING PRINCIPLES

- Test domain rules independently from UI and external providers.
- Test on a narrow Android/mobile viewport early.
- Treat import files and provider capability claims as untrusted until validated.
- Test backup restoration, not only backup creation.
- Distinguish implemented, tested, and verified from planned or NOT VERIFIED.
- Current CI runs Vitest domain tests, TypeScript checking, Vite production build, and a non-blocking npm audit summary. No paid API or generation call is part of automated tests.

## 2. TEST LEVELS

| Level | Focus | Proposed tool/method |
|---|---|---|
| Unit | IDs, validation, duration rules, status transitions, cost gates | Vitest |
| Schema | JSON import/export, versioning, migration | Vitest + fixtures |
| Integration | IndexedDB repositories and transaction behavior | Partial; no dedicated IndexedDB integration test suite yet |
| UI | Forms, navigation, review, approval gates | React Testing Library or equivalent |
| End-to-end | Create/edit/reopen/export/import project | Not automated yet; manual browser/device test pending |
| Device smoke | Android browser, file picker, download, reload, storage warning | Manual checklist on target device |
| Security | Unsafe archive paths, malformed imports, secret scanning | Test fixtures and repository secret scan |

## 3. CORE ACCEPTANCE SCENARIOS

### Project and production rules
- Create, rename, and reopen a project.
- Create an episode with 9:16 target settings.
- Reject a seventh production part.
- Reject any part with duration above 10 seconds or at/below zero.
- Warn unless planned total duration is between 45 and 60 seconds before final approval.
- Preserve the user's ability to choose any tool for any part.

### Tool neutrality
- A single part accepts multiple attempts.
- Attempts may reference different tool profiles.
- Manual mode never reports API submission or job monitoring.
- Unknown provider capabilities remain NOT VERIFIED.
- Chargeable operations and chargeable retries remain blocked without a specific approval event.

### Canonical assets and approvals
- An approved asset cannot be silently overwritten.
- Generated status does not automatically mean approved or verified.
- Missing media is visibly marked MISSING.
- Approval events record exact scope and timestamp.

### Persistence and portability
- Project data survives reload in the same supported browser profile.
- Metadata JSON round-trip preserves records.
- ZIP round-trip preserves selected media and relationships.
- Invalid archives are rejected before database mutation.
- Restore conflicts are shown before the user confirms.

### Mobile usability
- Essential screens fit a narrow phone viewport without horizontal scrolling.
- Controls have readable labels and usable touch targets.
- Long filenames and prompts remain navigable.
- File selection and download are tested on the target Android browser.
- Storage limitations and backup reminders are visible.

## 4. RELEASE GATES

A build must not be called MVP-ready until:
- All critical unit/schema tests pass.
- Core end-to-end flows pass.
- No known data-loss defect remains open.
- Backup restore passes on a clean test profile.
- Android device smoke test is completed.
- No secrets are committed.
- All unsupported features are clearly labelled.

## 5. TEST EVIDENCE

For each test run record:
- app build/commit;
- device and browser version;
- test date;
- scenario and expected result;
- actual result;
- pass/fail/blocked;
- defect reference;
- evidence location, if any.

Do not fabricate test evidence. A test not run is NOT RUN, not PASS.

**END — MVP TEST STRATEGY v1.0**