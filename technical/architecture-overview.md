# TECHNICAL ARCHITECTURE OVERVIEW

**Document:** Technical Architecture  
**Version:** 1.0  
**Status:** APPROVED DESIGN — PHASE 3 MVP IMPLEMENTED IN DRAFT PR; RELEASE VERIFICATION PENDING  
**Project:** Desi AI 3D Video Studio  
**Authority:** Master Project Bible v1.5

## 1. ARCHITECTURE GOALS

Design a mobile-friendly, cost-conscious, engine-independent production workspace that:
- Organizes projects, episodes, stories, storyboards, prompts, references, generated parts, audio, and exports.
- Allows one tool to create a complete video or multiple tools to create different parts.
- Supports both manual workflows and optional verified integrations.
- Preserves character identity, asset provenance, approval history, and continuity.
- Avoids mandatory subscriptions, a single AI provider, or a single cloud vendor.
- Can grow from a simple usable MVP into a larger Studio without rewriting its core data.

## 2. NON-GOALS FOR THE FIRST MVP

The first MVP will not promise:
- Direct integration with every AI video provider.
- Automatic generation on websites that do not expose an authorized supported interface.
- Automatic editing/rendering before a tested assembly implementation exists.
- Guaranteed free use of third-party services.
- Automated credit-balance discovery where providers do not expose it.
- A fully featured collaborative enterprise platform.

## 3. PROPOSED ARCHITECTURE

Use a **modular monolith with local-first data handling** as the initial implementation direction.

Why:
- It is simpler to build and maintain than microservices.
- It can be tested on a mobile browser and packaged later if needed.
- Manual import/export works without provider APIs.
- Modules can be separated later if real scale requires it.

Logical layers:

1. **Presentation layer:** mobile-first web interface; accessible forms, lists, review screens, and status indicators.
2. **Application layer:** project workflows, approval gates, validation, versioning, and orchestration.
3. **Domain layer:** project, episode, character, asset, storyboard, production part, tool profile, cost record, review, and export rules.
4. **Integration layer:** provider adapters, file import/export, and optional storage adapters.
5. **Persistence layer:** structured project metadata plus references to binary files.
6. **Media layer:** user-controlled files and generated media; large binaries need not be stored in source control.

## 4. HIGH-LEVEL DATA FLOW

User creates project
→ creates episode
→ drafts story and storyboard
→ selects any available tool for any part
→ records prompt and reference assets
→ generates externally or manually
→ imports result and records provenance
→ reviews continuity and quality
→ assembles using a selected editor/workflow
→ records export and approval.

No provider is mandatory in this flow. A project can use one provider, several providers, or entirely manual tools.

## 5. CORE MODULE BOUNDARIES

| Module | Responsibility |
|---|---|
| Project Workspace | Project settings, episodes, overall status |
| Character & Asset Registry | Canonical references, IDs, versions, rights, storage |
| Story & Script | Premise, beats, dialogue, punchline |
| Storyboard | Shots, durations, actions, camera, audio plan |
| Prompt Manager | Engine-adapted prompts and versions |
| Tool Registry | Tool profiles, capabilities, limits, verified integration status |
| Production Parts | Assignment chosen by user, generation records, imports |
| Continuity Review | Cross-part character, prop, scene, action, and frame checks |
| Audio | Dialogue, ambience, effects, approved music |
| Assembly & Export | Ordered parts, edit workflow, output metadata |
| Quality Control | Checklists, findings, approvals, final status |
| Cost & Usage | Estimates and verified actual usage |

Modules communicate through stable internal IDs and application services. Avoid direct hidden dependencies between UI screens.

## 6. TOOL-INDEPENDENT PRODUCTION MODEL

A production part must not have a hard-coded provider field as a required assignment. Instead, record the tool actually used for each generation attempt. A part can have multiple attempts using different tools.

A user may:
- Generate all parts with one tool.
- Use a different tool for every part.
- Recreate a failed part elsewhere.
- use manual editing or import/export.
- leave the tool undecided until production.

Tool choice is per task/attempt, not fixed by part number or project template.

## 7. STORAGE STRATEGY

Separate metadata from media binaries.

- Metadata: structured records for projects, episodes, assets, prompts, attempts, reviews, and exports.
- Media: files stored in user-selected local/device/cloud storage.
- Repository: source code and documentation; do not commit large production media by default.
- Asset records: store file name, media type, dimensions/duration where known, storage reference, checksum when available, and verification status.

The first MVP should not require a paid backend. Evaluate browser-local persistence for a single-device prototype, but provide export/backup because browser data can be cleared or lost. Do not claim sync or backup until implemented and tested.

## 8. PROPOSED IMPLEMENTATION PATH

1. Confirm the architecture and data model.
2. Build a small local-first prototype for project, episode, and asset records.
3. Add story, storyboard, prompt, and part tracking.
4. Add import/export and provenance.
5. Add continuity and QC checklists.
6. Add optional provider adapters only after capability and authorization checks.
7. Add assembly automation only after choosing and testing a suitable supported implementation.

## 9. PROPOSED MVP TECHNOLOGY DECISIONS

See [MVP Stack Decision](mvp-stack-decision.md) for the full rationale. Proposed choices:
- React + TypeScript + Vite for a responsive web application.
- PWA capability as a later, tested enhancement; do not promise installability before Android browser verification.
- Native browser IndexedDB for local structured records (Dexie is not installed).
- Handwritten domain validation and a constrained store-only ZIP reader/writer for portable packages; no Zod or JSZip dependency is currently installed.
- Vitest for domain tests. Playwright/browser automation is not yet implemented.
- No mandatory backend, paid service, cloud sync, or provider API in the first MVP.

See [Persistence, Backup & Restore](persistence-backup-restore.md) and [Project Import & Export](import-export-spec.md) for the proposed data portability contract.

## 10. REMAINING PRODUCT DECISIONS

- Real Android/browser acceptance test and backup/restore end-to-end verification remain pending.
- Whether cloud sync is ever required; excluded from MVP until explicitly requested.
- Video assembly/editor integration; separate evaluation after manual workflow is proven.
- Provider APIs; verify current official docs and user authorization individually.

The target Android browser/device must pass a prototype smoke test before compatibility is claimed.

## 11. ACCEPTANCE CRITERIA

Architecture is ready for implementation when:
- All major modules and their responsibilities are clear.
- Project and asset IDs are stable.
- A part can be produced with any tool or manually.
- Multiple attempts can be attached to one part.
- Approval and generated/verified statuses are distinct.
- Metadata and binary storage are separated.
- No paid service or unsupported API is required for the basic workflow.
- Backup/export and loss-of-local-data risks are documented.

**END — TECHNICAL ARCHITECTURE OVERVIEW v1.0**