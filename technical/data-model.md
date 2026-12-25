# CORE DATA MODEL

**Document:** Core Data Model  
**Version:** 0.1  
**Status:** DESIGN REFERENCE — IMPLEMENTED MVP SUBSET; NOT ALL ENTITIES ARE BUILT  
**Related:** [Technical Architecture](architecture-overview.md)

## 1. DESIGN RULES

- Use stable IDs that do not depend on display names or file paths.
- Keep canonical project rules separate from episode-specific content.
- Separate an intended production part from its individual generation attempts.
- A part may have many attempts and may use different tools across attempts.
- Store media binaries separately; records point to their storage location.
- Preserve version history and approval events.
- Unknown values remain null / NOT VERIFIED; never fabricate them.

## 2. CORE ENTITIES

| Entity | Purpose | Example ID |
|---|---|---|
| Project | A creative production workspace | PRJ-0001 |
| Episode | One short video within a project | EP-0001 |
| Character | Recurring character identity | CH-001 |
| Asset | Image, video, audio, document, or reference | AST-0001 |
| Story | Episode premise, beats, and dialogue | STR-0001 |
| Storyboard | Visual plan and shot list | STB-0001 |
| Production Part | Planned segment of final video | PART-0001 |\n| Production Plan | Project-linked ordered clip timeline | PLAN-0001 |\n| Production Clip | One imported or planned clip in the timeline | CLIP-0001 |
| Tool Profile | Describes an external tool and capabilities | TOOL-0001 |
| Generation Attempt | One actual or manually recorded attempt | TRY-0001 |
| Prompt Version | Engine-adapted prompt revision | PRM-0001 |
| Review | QC or continuity review | REV-0001 |
| Approval Event | Explicit user approval for a defined item | APR-0001 |
| Cost Record | Estimated or verified usage/cost | COST-0001 |
| Export | Assembled output and technical metadata | EXP-0001 |

## 3. RELATIONSHIPS

- One Project has many Episodes.
- One Episode has one or more Story and Storyboard versions.
- One Episode has up to six planned Production Parts under the current project rules.
- One Production Part has zero or many Generation Attempts.
- Each Generation Attempt may reference one Tool Profile, one Prompt Version, and multiple input/output Assets.
- One Asset may be referenced by many episodes or parts.
- One Episode may have many Reviews, Approval Events, Cost Records, and Exports.
- One Character may be referenced by many Stories, Storyboards, and Assets.

## 4. FIELD DEFINITIONS

### Project
- id, name, description, bible_version, status, created_at, updated_at.

### Episode
- id, project_id, title, target_duration_seconds, aspect_ratio, target_width, target_height, target_fps, status.

### Character
- id, official_name, visual_rules_reference, canonical_asset_id, status.

### Asset
- id, project_id, category, filename, mime_type, storage_uri, version, checksum, source, rights_note, approval_status, verification_status, created_at.

### Story
- id, episode_id, version, premise, hook, setup, escalation, punchline, ending, dialogue_text, status.

### Storyboard
- id, episode_id, version, total_planned_duration, status, notes.

### Production Part
- id, episode_id, sequence_number, planned_duration_seconds, story_purpose, start_state, end_state, continuity_notes, status.

### Production Plan\n- id, project_id, aspect_ratio (9:16), resolution (1080x1920), clips, updated_at.\n\n### Production Clip\n- id, part_id, sequence_number, duration_seconds, status, tool_name, source_file_name, start_frame_ref, end_frame_ref, notes.\n\n### Tool Profile
- id, provider_name, product_name, official_url, access_mode, capability_notes, known_limits, official_api_status, verification_date, evidence_uri, status.

### Generation Attempt
- id, production_part_id, tool_profile_id, prompt_version_id, started_at, completed_at, attempt_status, output_asset_ids, actual_usage, failure_reason, notes.

### Prompt Version
- id, production_part_id, tool_profile_id, version, prompt_text, negative_constraints, reference_asset_ids, status.

### Review
- id, target_type, target_id, review_type, checklist_version, findings, result, reviewer, reviewed_at.

### Approval Event
- id, target_type, target_id, decision, approved_scope, approver, timestamp, notes.

### Cost Record
- id, related_attempt_id, currency, estimated_amount, actual_amount, source, verification_status, timestamp.

### Export
- id, episode_id, asset_id, sequence_manifest, duration_seconds, width, height, fps, audio_status, qc_status, approval_status, created_at.

## 5. STATUS ENUMS

Use a controlled vocabulary and do not mix unrelated states:

- Workflow: DRAFT, IN_PROGRESS, AWAITING_REVIEW, BLOCKED, COMPLETE, ARCHIVED.
- Approval: NOT_REQUESTED, AWAITING_APPROVAL, APPROVED, REJECTED, REVOKED.
- Generation: NOT_STARTED, SUBMITTED, RUNNING, SUCCEEDED, FAILED, CANCELLED, UNKNOWN.
- Verification: VERIFIED, FAILED, NOT_VERIFIED.
- Asset availability: AVAILABLE, MISSING, EXTERNAL_REFERENCE, UNKNOWN.

A generated result may be SUCCEEDED while its approval status remains AWAITING_APPROVAL and verification remains NOT_VERIFIED.

## 6. VALIDATION RULES

- Current project target: final duration 45–60 seconds.
- Current project maximum: six production parts per episode.
- Each part duration must be a whole number of seconds, greater than zero and no more than 10 seconds.
- Sum of planned part durations must be between 45 and 60 seconds before final approval.
- Aspect ratio must be 9:16 for the current short-video format.
- Each production part sequence number must be unique within its episode.
- Generation attempts must belong to an existing production part.
- Approval events must identify exactly what was approved and by whom.
- A cost amount must include currency and source; unverified estimates must not be presented as actual charges.
- Tool capability claims must include evidence or be marked NOT VERIFIED.

## 7. EXAMPLE: TOOL-NEUTRAL PRODUCTION PART

```json
{
  "id": "PART-0001",
  "episode_id": "EP-0001",
  "sequence_number": 1,
  "planned_duration_seconds": 8,
  "status": "IN_PROGRESS",
  "generation_attempts": [
    {
      "id": "TRY-0001",
      "tool_profile_id": "TOOL-0003",
      "attempt_status": "FAILED"
    },
    {
      "id": "TRY-0002",
      "tool_profile_id": "TOOL-0007",
      "attempt_status": "SUCCEEDED"
    }
  ]
}
```

The example is illustrative only. It does not assert that these tools or attempts exist.

## 8. MIGRATION AND VERSIONING

- Add a schema_version to persisted project data.
- Keep migration functions for future schema changes.
- Never silently discard unknown fields during import.
- Validate imported JSON before accepting it.
- Keep a backup before applying a migration.
- Record migration success or failure.

**Implementation note:** The current browser store persists Projects, Stories, Prompts, QC records, Production Plans, and Assets in IndexedDB. JSON backup is v4; project ZIP package is v2. The complete conceptual entities above are not all implemented.\n\n**END — CORE DATA MODEL v0.1**