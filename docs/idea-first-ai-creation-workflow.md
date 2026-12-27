# Idea-First AI Creation Workflow — Product Requirements

**Status:** Proposed for review; not implemented.
**Scope:** DESI AI 3D VIDEO STUDIO, engine-independent story-to-video workflow.

## Problem

The current Stories editor requires users to manually enter the story title, logline, hook, synopsis, script, punchline, and individual storyboard scene fields. This is the opposite of the intended beginner workflow: the user supplies a simple idea and reviews AI-prepared creative material.

The current app has no configured AI model/provider integration. UI work alone must not be presented as real AI generation.

## Target user experience

### 1. Idea input
- One primary input: "अपना वीडियो आइडिया लिखें".
- Optional controls: genre/tone, target duration (default from the project bible), language, visual style, and constraints.
- Reuse the selected project's saved canon and approved assets automatically.
- Do not ask the user to manually create scenes or fill production metadata.

### 2. Generate a complete story package
When an AI provider is configured, generate a structured, editable draft containing:
- title, logline, opening hook, synopsis;
- complete screenplay with scene headings, action, and dialogue;
- final punchline / ending;
- estimated duration and scene/beat breakdown;
- list of required characters, locations, props, and recurring assets;
- continuity risks and assumptions.

Generation must return a draft, never silently mark content approved.

### 3. Character review
- Detect characters from the script.
- Reuse existing approved character assets when identities match.
- Propose new character sheets only for genuinely new characters.
- Show each character separately with Edit, Regenerate, Approve, and Reject actions.
- Preserve locked character references; never overwrite them without explicit approval.
- Clearly distinguish generated previews from approved reference assets.

### 4. Story and script review
- Present the story as a readable document, not a long form with many required fields.
- Allow inline editing of story beats, dialogue, and punchline.
- Support regenerate-this-section while preserving approved sections.
- Provide Approve Story and Request Changes actions.
- Do not advance until the user approves the story package.

### 5. Automatic downstream preparation
After story approval, derive and save:
- storyboard scenes and shot breakdown;
- character/location/prop references;
- start/end frame descriptions and continuity anchors;
- per-shot image/video prompts adapted to a user-selected engine;
- audio dialogue, ambience and SFX cues, respecting project audio rules;
- production-part plan and automation checklist.

Do not ask the user to manually retype information already present in the approved story package.

### 6. Automation workspace
- Show one task-oriented queue with clear statuses, blockers, and next action.
- Batch tasks where safe; preserve per-part approval gates and explicit review checkpoints.
- Support mixed-tool workflows and manual import/export.
- Do not claim direct submission to an external provider unless a verified adapter exists.
- Clip import, continuity review, audio review, assembly and final QC remain explicit, traceable tasks.

## AI provider and cost boundary

- No paid API, paid generation, or chargeable action without explicit user approval.
- Do not ask users to paste secret API keys into ordinary browser fields or commit secrets.
- Prefer a secure server-side provider adapter or a documented safe connection flow.
- If no provider is configured, label generation as unavailable and offer a clearly marked manual draft path; never simulate AI generation.
- Keep provider adapters engine-independent.

## Data and migration

- Preserve existing IndexedDB projects, stories, character assets, and automation runs.
- New generated story packages must link to the existing project and approved assets.
- Existing manual Stories and Storyboard editors remain accessible for legacy records and advanced edits.
- No destructive database reset or migration that drops existing records.

## Acceptance criteria

1. A user can start from one idea input without creating scene rows manually.
2. One generation request produces the complete editable story package.
3. The package includes a character roster and identifies reused versus new characters.
4. Story text, dialogue, and punchline can be edited before approval.
5. Only explicit user approval advances the workflow.
6. Approved story data automatically populates storyboard and production planning.
7. No previously entered data is lost.
8. Provider-not-configured, provider-failure, and retry states are honest and recoverable.
9. No paid operation occurs without explicit approval.
10. Unit tests cover generation parsing/validation, editing, approval gates, persistence, retry, and migration.

## Delivery slices

- Slice A: Idea-first UX, structured draft schema, validation, local persistence, and tests (no live model calls).
- Slice B: Secure provider adapter and actual story/script generation, only after provider and cost approach are approved.
- Slice C: Character-sheet generation/reuse and approval controls.
- Slice D: Approved-story-to-storyboard/prompt/production automation.
- Slice E: end-to-end mobile/browser acceptance and regression tests.

## Explicit non-goals

- No forced Gemini/Google Flow allocation.
- No claim that all external AI sites can be controlled automatically.
- No automatic image/video generation without explicit user authorization.
- No production deployment as part of this proposal.
