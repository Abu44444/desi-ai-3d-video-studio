# IMPLEMENTATION READINESS BACKLOG

**Document:** Phase 2 Exit / Phase 3 Backlog  
**Version:** 1.1  
**Status:** MVP CORE IMPLEMENTED — DEVICE RELEASE GATES REMAIN

## 1. ENTRY CONDITION

The user approved the MVP stack and authorized Phase 3 on 2026-12-26. Completion claims require actual code and test evidence.

## 2. MVP WORK PACKAGES

### P0 — Repository and app shell
- [x] Create application source structure.
- [x] Add TypeScript, React, Vite, and test configuration.
- [x] Add responsive navigation and app sections.
- [x] Add build and test instructions.
- [x] Add automated GitHub Actions CI for tests, TypeScript, and production build.
- [x] Add basic repository hygiene via .gitignore.
- [x] Upgrade vulnerable dependencies; latest audited run reports zero vulnerabilities.

**P0 status:** CI verified on the Phase 3 audit head. A committed package-lock and Android device acceptance are still pending.

### P1 — Domain and schema
- [x] Project and production-part types and duration validation.
- [x] Story/script/storyboard types and validation.
- [x] Prompt template types and validation.
- [x] Continuity/QC record types.
- [x] Production Plan and Production Clip types and validation.
- [ ] Full generation-attempt, tool-profile, approval-event, cost, and export schemas.
- [ ] Formal versioned migration framework for all record types.

### P2 — Local persistence
- [x] Native IndexedDB repositories for projects, stories, prompts, QC, production plans, and assets.
- [x] Project/story/prompt/QC/production-plan create, read, update, and delete operations.
- [x] Local video and character-reference asset storage.
- [x] Atomic multi-store import and project-dependent deletion transactions.
- [ ] Browser storage quota warnings and tested recovery UX.
- [ ] Dedicated IndexedDB integration tests and Android reload/reopen acceptance.

**Implementation note:** Native IndexedDB is used; Dexie is not installed.

### P3 — Manual production workflow
- [x] Project workspace and 45–60 second / six-part / 9:16 validation.
- [x] Character registry placeholder and local CH-001 reference import.
- [x] Story, script, and storyboard editor (up to 30 scenes).
- [x] Prompt Library with reusable templates.
- [x] Manual continuity/QC checklist.
- [x] Video Production timeline with up to six clips, per-clip status, tool/editor notes, video-file import, Start/End Frame references, and continuity notes.
- [ ] Generation-attempt history and provenance records.
- [ ] Explicit approval-event history and version rollback.

### P4 — Portability and recovery
- [x] JSON backup v4; legacy v1–v3 import supported.
- [x] Project ZIP package v2; legacy ZIP v1 import supported.
- [x] Import preflight validation and single IndexedDB transaction per import.
- [x] ZIP CRC, path traversal, duplicate-path, and local/central header checks.
- [x] Project-scoped media packaging and 100 MB ZIP export/import limit.
- [ ] Import preview and user-selectable merge/replace behavior.
- [ ] Automatic pre-import safety snapshot.
- [ ] Full browser/device round-trip backup/restore acceptance.

### P5 — Quality and device validation
- [x] Duration, part-count, and aspect-ratio validation.
- [x] Manual continuity and QC checklist.
- [x] GitHub CI: 19 tests across 5 files, TypeScript check, and Vite production build.
- [x] npm audit reports zero vulnerabilities on the verified audit head.
- [ ] Android browser smoke test and full user-workflow acceptance.
- [ ] Browser end-to-end automation.
- [ ] Release checklist and user acceptance.

## 3. EXPLICITLY OUT OF MVP SCOPE

- Automatic generation on arbitrary AI websites.
- Browser scraping or unsupported UI automation.
- Mandatory cloud account, sync, or paid backend.
- Automatic credit balance discovery.
- Automatic paid retries.
- Full multi-track timeline editor, transitions, audio mixing, or final MP4 rendering.
- Provider-specific assignment by production-part number.

## 4. DEFINITION OF DONE

A work package is done only when code exists, tests pass, user-facing limitations are documented, and the result is verified in the target environment. Documentation alone does not count as an implemented feature.

**END — IMPLEMENTATION READINESS BACKLOG v1.1**
