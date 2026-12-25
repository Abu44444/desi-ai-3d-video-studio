# AI TOOL ADAPTER SPECIFICATION

**Document:** AI Tool Adapter Contract  
**Version:** 0.1  
**Status:** DRAFT — AWAITING USER REVIEW  
**Related:** [Technical Architecture](architecture-overview.md)

## 1. PURPOSE

Define one consistent internal way to describe and use external AI tools without binding the Studio to a specific provider.

A tool profile is not automatically an integration. A documented manual workflow and a tested API integration are different access modes and must be labelled separately.

## 2. ACCESS MODES

- MANUAL: user opens the external tool, submits prompts, downloads output, and imports files.
- OFFICIAL_API: integration uses a provider's documented and authorized API.
- FILE_HANDOFF: Studio prepares prompts/references and accepts returned files without controlling the external generation.
- UNAVAILABLE: tool cannot currently be used in this workflow.

Do not use browser automation, scraping, credential sharing, or undocumented endpoints as a substitute for an official supported API.

## 3. TOOL PROFILE CONTRACT

Required metadata:
- Stable tool_profile_id.
- Provider and product name.
- Official website / documentation reference.
- Access mode.
- Supported task types, if verified.
- Input and output formats, if verified.
- Duration, resolution, reference-image, and audio capabilities, if verified.
- Known limitations and plan/region restrictions, if known.
- API availability and verification evidence.
- Last verified date and status.

Unknown capabilities must be marked NOT VERIFIED.

## 4. PROVIDER-NEUTRAL OPERATIONS

The internal interface may expose these conceptual operations:
- describe_capabilities()
- validate_request(request)
- prepare_job(request)
- submit_job(request) — only for a verified official API integration
- get_job_status(job_id) — only when the official API supports it
- import_result(file, metadata)
- cancel_job(job_id) — only when officially supported

Manual mode uses prepare_job and import_result. It must not pretend to submit or monitor a job.

## 5. COMMON REQUEST SHAPE

A generation request should contain:
- request_id
- project_id, episode_id, production_part_id
- prompt_version_id
- task_type
- prompt and negative constraints
- input asset references
- requested duration and aspect ratio
- requested output properties
- user authorization event ID
- cost approval event ID, when chargeable
- selected tool profile ID

Validate that the requested capability is supported before submission. If support is unknown, warn and require the user to check the provider's current interface.

## 6. COMMON RESULT SHAPE

A result record should contain:
- attempt_id
- tool_profile_id
- external_job_id, if provided
- attempt status
- output asset references
- actual duration / dimensions / format when measured
- actual usage or cost only when evidenced
- timestamps and error information
- provenance and verification notes

## 7. USER CONTROL AND APPROVAL GATES

- Tool choice remains with the user for every part and attempt.
- No default provider assignment by part number.
- No generation without explicit authorization for the specific generation.
- No paid API or chargeable operation without explicit approval.
- Do not store third-party passwords or expose API keys in project records.
- The user can choose manual mode even when an API integration exists.
- Switching tools must not require changing the production part's identity or story data.

## 8. INTEGRATION MATURITY LEVELS

| Level | Meaning |
|---|---|
| L0 — Listed | Tool name recorded; capabilities not verified |
| L1 — Researched | Official docs reviewed; capability evidence recorded |
| L2 — Manual tested | Manual prompt/export/import workflow tested |
| L3 — API tested | Official API connection and basic request tested |
| L4 — Production verified | Error handling, security, costs, retries, and output handling tested |

Never claim a level that has not been achieved. A provider may remain at L0 or L1 while the Studio still works through other tools.

## 9. ERROR HANDLING

Represent unsupported capability, rate limit, quota exhaustion, network failure, invalid input, provider failure, missing output, import failure, and user cancellation as distinct outcomes where evidence permits.

Do not automatically retry chargeable requests. Ask for approval before any retry that may incur a cost.

## 10. ACCEPTANCE TESTS

- One production part can be associated with multiple tool attempts.
- A manual workflow does not call or imply an API.
- An API operation is blocked unless the adapter is verified and authorized.
- Tool switching does not alter character, story, or part identity.
- Unknown capability values remain NOT VERIFIED.
- Costly retries require explicit approval.
- Import records preserve source tool, time, prompt version, and output metadata where available.

**END — AI TOOL ADAPTER SPECIFICATION v0.1**