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


## Prompt Recovery & Retry Cycle

Every generated scene prompt must have a recoverable, user-visible retry workflow. The purpose is to solve a scene-generation failure, not to blindly repeat the same prompt.

### Retry flow

1. **Original attempt:** Save the exact prompt, selected engine/tool, settings (when available), source references, and resulting asset/status.
2. **Failure capture:** Let the user mark a result as failed or not usable and optionally select a failure category: character/identity drift, anatomy, motion/action, camera/framing, environment/props, temporal consistency, text/artifact issue, tool limitation, or other.
3. **Alternative 1 — clarify:** Rewrite ambiguous wording and make the requested action, subject, framing, and constraints more explicit while preserving approved story intent and canon.
4. **Alternative 2 — simplify:** Reduce simultaneous actions, separate complex motion into smaller shots, or simplify camera movement without changing the story outcome.
5. **Alternative 3 — restructure:** Offer a different shot design or staging approach that can communicate the same story beat.
6. **Alternative 4 — tool/settings alternative:** Suggest a different compatible model/tool or settings only when the user has access and the capability is verified. Never assume an integration or availability.
7. **Recovery advice:** If attempts continue to fail, explain the likely limitation and provide concrete options, such as using a still/reference frame, splitting the action, changing the shot size, simplifying background motion, using a cutaway/reaction shot, or completing the shot manually in an editor.

### User control and safeguards

- Show each alternative with the reason for the change and what visual/story element it preserves.
- Let the user choose which alternative to try; do not launch chargeable generation automatically.
- Preserve the original prompt and every revision as version history; never overwrite an approved prompt.
- Keep character identity, approved visual references, dialogue, story intent, audio rules, and continuity constraints locked unless the user explicitly changes them.
- Do not retry indefinitely. Use a configurable attempt limit (default proposal: 4 total attempts including the original), then switch to recovery suggestions and ask the user what to do next.
- Distinguish prompt failure from provider failure, quota/credit exhaustion, unsupported features, and an output that was generated but failed creative QC.
- Where an external tool has no verified API, provide copy/export and manual result-import steps; do not claim automatic retries.
- A successful generation is not automatically approved. The user must review and approve the resulting scene.
- No paid retry, model switch, or generation without explicit user authorization.

### Acceptance criteria

1. Every attempt is recorded against the same scene with prompt version, tool, status, and user feedback.
2. Alternatives are materially different and explain their intended correction; no duplicate prompt loops.
3. Approved canon and constraints survive every rewrite.
4. The user can compare attempts and select/restore any prior version.
5. The system stops at the configured limit and presents actionable recovery suggestions.
6. Provider/API errors and generation-quality failures are reported separately.
7. Tests cover retry sequencing, attempt limits, version history, approval protection, and no automatic paid calls.
