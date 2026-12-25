# MVP TECHNOLOGY STACK DECISION

**Document:** MVP Stack Decision Record  
**Version:** 1.0  
**Status:** APPROVED — IMPLEMENTED WITH DOCUMENTED MVP DEVIATIONS  
**Project:** Desi AI 3D Video Studio  
**Decision type:** Initial MVP only; reversible where practical

## 1. DECISION SUMMARY

Propose a **mobile-first Progressive Web App (PWA)-capable web application**, built as a modular monolith.

| Concern | Proposed choice | Reason |
|---|---|---|
| Language | TypeScript | Type safety across domain, UI, and import/export |
| UI | React | Component-based screens and broad ecosystem |
| Build tooling | Vite | Lightweight development/build workflow |
| Styling | Plain CSS with responsive design tokens | Avoid unnecessary UI framework dependency |
| Local database | Native browser IndexedDB | Structured browser-local persistence without a paid backend; Dexie is not installed |
| Validation | Handwritten TypeScript domain validation | Used by the current MVP; Zod is not installed |
| Backup archive | Custom store-only ZIP reader/writer | Used by the current MVP; JSZip is not installed |
| Unit/domain tests | Vitest | Fast tests for validation and business rules |
| Browser workflow tests | Manual acceptance pending | Playwright is not installed |
| Hosting | Static hosting only if/when needed | No server required for the initial local-first prototype |

This decision is approved and partially implemented on the Phase 3 branch. GitHub CI verifies unit tests, TypeScript, and Vite build; Android device acceptance is still pending.

## 2. WHY THIS FITS THE MVP

- Can be opened in a modern Android browser without installing a native app.
- Can be made installable as a PWA after browser/device tests.
- Core project organization and manual file handoff do not require an AI-provider API.
- Local persistence avoids a mandatory paid backend.
- Data can be exported in portable formats rather than being trapped in one service.
- TypeScript and modular boundaries allow future adapters without assigning providers to fixed production parts.

## 3. OPTIONS NOT SELECTED FOR THE FIRST MVP

- **Native Android/Flutter app:** not selected initially because it adds packaging and development complexity before the workflow is proven.
- **Cloud database/backend:** not selected because the first version should not require paid hosting, accounts, or network access for basic project records.
- **Microservices:** not selected because the project does not need distributed services at MVP scale.
- **Automatic video generation/editing:** not part of this stack decision; external tools remain user-selected and video assembly requires a separate tested decision.

## 4. IMPORTANT LIMITATIONS

- IndexedDB is browser/device-local, not a cloud sync system.
- Browser storage can be cleared, evicted, or lost when the device/browser changes.
- PWA installability and file handling must be tested on the target Android browser before being promised.
- Static hosting does not make local data private if users export or share files themselves; sensitive assets must not be placed in a public repository.
- A browser app should not be treated as a full video editor.
- No provider API, generation job submission, or credit tracking is included by default.

## 5. IMPLEMENTATION RULES

- Keep business rules out of React components.
- Keep provider-specific code behind adapter interfaces.
- Use stable IDs and versioned schemas.
- Validate every import before writing to the local database.
- Never store API secrets in local project records or source control.
- Keep the basic workflow usable in MANUAL mode.
- Add service-worker/offline caching only after the core app and update behavior are tested.

## 6. ACCEPTANCE CHECKS BEFORE LOCKING THIS DECISION

1. Build and open a minimal prototype on the target Android device/browser.
2. Create, edit, close, and reopen a project without losing data.
3. Export and restore a project backup.
4. Test large file selection and media handoff limitations.
5. Verify responsive layout at narrow mobile widths.
6. Run the automated test suite.
7. Confirm the user accepts the local-only storage and backup responsibility.

**Decision status:** Proposed. Do not treat this stack as locked until user approval.

**END — MVP TECHNOLOGY STACK DECISION v1.0**