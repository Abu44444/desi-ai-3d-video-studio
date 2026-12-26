# End-to-End Video Production Automation

**Status:** IMPLEMENTATION IN PROGRESS — DOMAIN WORKFLOW ENGINE ADDED; UI, PERSISTENCE, E2E AND MEDIA ASSEMBLY REMAIN.

## Product boundary

The Studio automates its own workflow and evidence tracking. It must not claim to control arbitrary third-party websites. External generation is either:
- MANUAL: user submits the prompt and imports the result.
- FILE_HANDOFF: Studio packages prompts/references and accepts returned files.
- OFFICIAL_API: only a documented, authorized, tested provider adapter may submit/status-track jobs.
- UNAVAILABLE: no supported route exists.

No scraping, credential sharing, undocumented endpoints, automatic paid retries, or hidden provider assignment.

## Pipeline

1. Story and script validation.
2. Storyboard completeness.
3. Per-part prompt/reference package.
4. Clip generation attempt tracking and import.
5. Continuity and visual QC.
6. Audio review, including mandatory no-BGM confirmation.
7. Assembly handoff/review.
8. Final export verification: file reference, 45–60 seconds, 9:16, 1080x1920.

## Approval and cost gates

- User chooses a tool for every task/attempt.
- Image/video generation requires explicit user authorization.
- Chargeable API submission requires explicit cost approval.
- Official API adapters must be verified before they can submit jobs.
- Manual and file-handoff work must never be represented as an API submission.
- Failed/retry attempts remain separate records; never silently retry chargeable work.

## Completion definition

The workflow is complete only when every pipeline gate has evidence, a final export is recorded, all project rules pass, automated tests pass, and the UI/persistence/browser E2E/device acceptance are verified.

The domain engine is only the first implementation slice. It does not yet provide the full UI, persistent run history, prompt generation from story data, provider APIs, or final MP4 rendering.
