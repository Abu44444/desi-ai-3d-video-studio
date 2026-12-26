# Desi AI 3D Video Studio

**Project Status:** Master Project Bible v1.5 — APPROVED & LOCKED  
**Official Character:** गट्टू चाचा (Gattu Chacha)  
**Character ID:** CH-001  
**Official Tagline:** न बंदूक, न तलवार… गट्टू चाचा का दिमाग ही है हथियार!

Desi AI 3D Video Studio is an AI-assisted, engine-independent workflow for creating original, relatable 3D animated comedy videos based on Indian family and mohalla life, with a Kanpuriya flavour.

## Official project rules

| Item | Locked decision |
|---|---|
| Video duration | 45–60 seconds |
| Maximum production parts | 6 |
| Maximum duration per part | 10 seconds |
| Aspect ratio | 9:16 vertical |
| Target resolution | 1080 × 1920 |
| Visual direction | Cinematic stylized 3D animation |
| Primary platform | Instagram Reels |
| Secondary platform | YouTube Shorts |

Each part may be shorter than 10 seconds. The assembled video must total 45–60 seconds. Do not add filler just to reach 60 seconds.

## Official character

**गट्टू चाचा (Gattu Chacha), CH-001**
- Elderly, clever, witty, and quick-thinking.
- Dark wavy black-and-white hair.
- White beard and curled white moustache.
- Mustard/yellow kurta, white dhoti, white shoulder gamcha, brown traditional shoes.
- The user-approved Character Sheet is the controlling visual reference.
- Do not change defining visual features without explicit user approval.

The former working name **चाचा तिकड़मलाल** is retired and must not be used as the official character name.

## Creative direction

Original desi family and mohalla comedy: neighbours, relatives, everyday misunderstandings, tea-stall conversations, household situations, mobile/social-media moments, clever jugaad, and memorable punchlines.

Broad creative inspirations are not permission to copy another creator's protected characters, scripts, dialogue, scenes, or distinctive presentation. Gattu Chacha must remain original. Viral performance is never guaranteed.

## Engine-independent production

**No fixed AI-tool allocation. The user chooses the tool.**
- The whole video may be made with one suitable AI tool.
- Different parts may be made with different AI tools.
- Any part may be revised or recreated in another suitable tool.
- Gemini, Google Flow, and other platforms are optional choices, not mandatory assignments.
- Use verified official APIs where available; otherwise use a documented manual import/export workflow.
- Adapt prompts to the selected engine and verify its actual capabilities.
- Do not claim an integration or automation works until it has been tested.

## Production and quality rules

Plan the story, dialogue, storyboard, prompts, references, and audio according to the selected tool's capabilities. **Mandatory continuity:** preserve the same approved character identity and voice, background/location layout, lighting and environmental conditions, props, ambience, dialogue recording character, and audio perspective across connected shots and parts. Any intentional change must be planned and approved. Review actual outputs side by side; prompts alone do not prove continuity.

**NO BACKGROUND MUSIC (NO BGM) — STRICT RULE:** Background music, songs, instrumental beds, and AI-generated music are prohibited in every video and final export. Permitted audio is dialogue, natural ambience, foley, and scene-specific sound effects only. Add funny/comedic SFX selectively to the exact visual beats (actions, reactions, reveals, pauses, and punchlines); do not cover dialogue or overload the scene. Each scene/part must list its SFX cue and trigger/timing, or state “No extra SFX — natural sound/dialogue only.” Check imported/generated clips and final export for unwanted BGM. See [Scene-by-Scene Audio & Comedic SFX Rules](project-bible/audio-sfx-rules.md) and [Mandatory Continuity Rules](project-bible/continuity-rules.md).

Before final export, check sequence, missing/duplicate parts, total duration, 9:16 framing, resolution, frame rate, transitions, audio sync, and the complete ending.

Use honest statuses: DRAFT, AWAITING REVIEW, APPROVED, GENERATED, VERIFIED, FAILED, and NOT VERIFIED. Generated does not mean approved; a prompt review does not verify generated footage.

## User approval and cost control
- The user is the Final Creative Director.
- No image or video generation without explicit authorization.
- No paid generation, paid API use, or chargeable action without explicit approval.
- Do not redesign the approved character or overwrite approved assets without permission.
- Never invent credit balances, prices, tool capabilities, or test results.
- Preserve version history and meaningful commit messages.

## Development roadmap
1. Foundation and project documentation.
2. Technical architecture and flexible engine integration.
3. Story, storyboard, prompt, and production workflow.
4. Continuity, assembly, audio synchronization, and quality control.
5. Mobile-friendly dashboard, verified automation, and expansion.

Roadmap items are planned work, not claims of implemented functionality. A module is complete only after implementation and testing.

## Foundation documentation

- [Master Project Bible v1.5](project-bible/master-bible.md)
- [Character Rules — CH-001](project-bible/character-rules.md)
- [Mandatory Audio, Character & Background Continuity Rules](project-bible/continuity-rules.md)
- [Storyboard & Shot-Planning Rules](project-bible/storyboard-rules.md)
- [Scene-by-Scene Audio & Comedic SFX Rules](project-bible/audio-sfx-rules.md)
- [Asset Management & Reference Registry](project-bible/asset-management.md)
- [Repository Structure & File Governance](project-bible/repository-structure.md)
- [CH-001 Character Asset Register](assets/characters/CH-001/README.md)
- [Phase 1 Foundation Audit](project-bible/foundation-audit.md)

**Phase 1 status:** Foundation documentation and governance committed. The exact approved character-sheet binary is registered but has not yet been verified as committed to this repository; see the Asset Management document and audit report.

## Phase 2 — Technical Architecture

**Status:** <b>APPROVED — DESIGN PACKAGE SIGNED OFF.</b> The user approved the proposed MVP stack on 2026-12-26. This is a completed technical design package, not a claim that every planned feature is implemented.

- [Technical Architecture Overview](technical/architecture-overview.md)
- [Core Data Model](technical/data-model.md)
- [AI Tool Adapter Specification](technical/ai-tool-adapter-spec.md)
- [Security, Privacy & Cost Safeguards](technical/security-and-privacy.md)
- [MVP Stack Decision](technical/mvp-stack-decision.md)
- [Persistence, Backup & Restore](technical/persistence-backup-restore.md)
- [Project Import & Export Specification](technical/import-export-spec.md)
- [MVP Test Strategy](technical/test-strategy.md)
- [Phase 2 Implementation Readiness Backlog](technical/phase-2-implementation-backlog.md)
- [Phase 2 Plan & Acceptance Gates](technical/phase-2-plan.md)

The approved direction is a mobile-first, modular, local-first Studio using React + TypeScript + Vite, native browser IndexedDB, portable JSON/ZIP backups, and manual import/export as the baseline. Dexie is not currently installed or used. No AI provider is mandatory; tool selection remains user-controlled. Android device compatibility still requires testing.

## Phase 3 — MVP Implementation

**Audit report:** [Phase 3 Audit & Stabilization](technical/phase-3-audit-report.md)

**Status:** IMPLEMENTED IN DRAFT PR — CI and device acceptance gates still required.

- Responsive mobile-first app shell: Home, Projects, Stories, Prompt Library, Characters, Workflow, Video Production, and Settings.
- Local IndexedDB persistence for projects, story/script/storyboards, prompts, QC records, production plans, and imported media assets.
- Project validation: 45–60 seconds total, up to 6 parts, 1–10 whole seconds per part.
- Story and storyboard editor with up to 30 scenes.
- Prompt templates and manual continuity/QC checklist.
- JSON backup v4 and project ZIP package v2, with preflight validation and transactional persistence for imports.
- Project deletion removes dependent stories, production plans, and project-scoped media in one IndexedDB transaction.
- Video Production timeline: up to 6 clips, per-clip status, selected tool/editor, video-file import (50 MB per clip), Start/End Frame references, and continuity notes.
- Project ZIP packages include that project's linked media plus the global CH-001 character sheet.

**Important limitations:** Video Production currently manages and orders clip assets; it is not a multi-track editor and does not render or encode a final MP4. Use an external editor for transitions, audio mixing, and final rendering. QC is manual; the app does not automatically inspect footage. Imported same-ID records are updated by design. ZIP supports uncompressed entries only and is limited to 100 MB.

**Verified on code commit `ad0ae79b8473f08b9812f92a321188108d7a3b82`:** 32 automated tests across 7 files, TypeScript check, Vite production build, npm audit (0 vulnerabilities), and GitHub Pages preview deployment all passed. Physical Android acceptance and browser end-to-end / backup-restore round-trip tests remain pending. The PR remains draft and unmerged; do not treat this as a production release. See [the current Phase 3 audit report](technical/phase-3-audit-report.md).

## Canonical document

The complete and controlling project rules are maintained in:

[project-bible/master-bible.md](project-bible/master-bible.md)

**Master Project Bible v1.5 — APPROVED & LOCKED**  
Lock date: 2026-12-26  
Any change to locked decisions requires explicit user approval and a new document version.