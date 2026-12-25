# ASSET MANAGEMENT & REFERENCE REGISTRY

**Document:** Asset Management Rules  
**Version:** 1.0  
**Status:** FOUNDATION STANDARD — ALIGNED WITH MASTER PROJECT BIBLE v1.3  
**Project:** Desi AI 3D Video Studio

## 1. PURPOSE

This document defines how character references, generated images, video parts, audio, project files, and approved exports are named, tracked, reviewed, and protected.

A registry entry does not mean the binary file is present in GitHub. Record storage location and verification status honestly.

## 2. ASSET CATEGORIES

- Character references and character sheets.
- Character poses, expressions, and approved variants.
- Location / environment references.
- Props and visual references.
- Storyboards and shot plans.
- Image-generation outputs.
- Video-generation outputs / production parts.
- Dialogue, ambience, sound effects, and approved music.
- Editing project files and final exports.
- Documentation, prompts, and quality-control reports.

## 3. CANONICAL CHARACTER REFERENCE

**Character:** गट्टू चाचा  
**ID:** CH-001  
**Approved reference filename recorded in project history:** `1000323404.png`  
**Reference status:** User-approved / locked (do not redesign).  
**Repository binary status:** NOT VERIFIED as committed in this repository.  
**Handling rule:** Preserve the approved source unchanged. Do not regenerate, edit, crop, relabel, or replace it as part of routine foundation work.

If the exact source file is not available in the current production workspace, request or retrieve the original approved file; do not substitute a similar-looking Library image based only on its description.

## 4. RECOMMENDED REPOSITORY LAYOUT

The following is the canonical target layout. A folder is considered present only after it exists in the repository.

```text
/
├── README.md
├── project-bible/
│   ├── master-bible.md
│   ├── character-rules.md
│   ├── storyboard-rules.md
│   ├── asset-management.md
│   ├── repository-structure.md
│   └── foundation-audit.md
├── assets/
│   ├── characters/
│   │   └── CH-001/
│   │       └── README.md
│   ├── locations/
│   ├── props/
│   └── approved-references/
├── projects/
│   └── episodes/
├── prompts/
├── production/
│   ├── storyboards/
│   ├── generated-parts/
│   └── edit-projects/
├── audio/
│   ├── dialogue/
│   ├── ambience/
│   ├── sound-effects/
│   └── approved-music/
├── exports/
│   ├── review/
│   └── approved-masters/
└── reports/
```

This is a target layout, not a claim that all folders or automation already exist. Avoid empty folders with no purpose; add a README or first real asset when a folder is created.

## 5. FILE-NAMING CONVENTION

Use lowercase kebab-case for ordinary files and stable IDs for assets.

Suggested pattern:
- Character: `CH-001_gattu-chacha_character-sheet_v1.0.png`
- Storyboard: `EP001_storyboard_v1.0.md`
- Prompt: `EP001_part-01_prompt_v1.0.md`
- Video part: `EP001_part-01_toolname_v1.0.mp4`
- Audio: `EP001_dialogue-scene-01_v1.0.wav`
- QC report: `EP001_quality-report_v1.0.md`

Never rename the original source file in place. If a normalized copy is needed, retain the source and record the copy relationship.

## 6. VERSIONING AND APPROVAL

- DRAFT: editable work in progress.
- AWAITING REVIEW: submitted for review, not approved.
- APPROVED: explicitly approved by the user.
- GENERATED: output exists; quality is not implied.
- VERIFIED: the named check was performed and passed.
- FAILED: the named check failed.
- NOT VERIFIED: source or evidence is unavailable or insufficient.

Keep approved masters immutable. Make a new version for changes; never overwrite an approved source without explicit permission.

## 7. ASSET REGISTER FIELDS

Each important asset should record:
- Asset ID.
- Display name.
- Category.
- Filename.
- Version.
- Status.
- Owner / approval authority.
- Source or origin.
- Storage location.
- Related character / episode / shot IDs.
- Date added.
- Verification notes.
- License / usage-rights notes where relevant.

## 8. STORAGE AND BACKUP

- GitHub is suitable for text documentation and appropriately sized project assets.
- Large media may be stored in a dedicated drive or media store; record its exact location and access method.
- Do not assume Git LFS, cloud storage, or external integrations are configured unless tested.
- Keep at least one independent backup of irreplaceable approved source assets.
- Never commit secrets, API keys, passwords, private credentials, or personal data.

## 9. RIGHTS AND SAFE USE

Use assets, music, voices, and reference material only when the project has the necessary rights and permissions. Do not copy another creator's protected character, script, or signature assets.

## 10. ASSET QUALITY CHECK

Before marking an asset verified:
- Open and inspect the actual file.
- Confirm the expected subject and content.
- Confirm dimensions / duration / format when relevant.
- Compare against the approved reference.
- Confirm the correct version and storage location.
- Record any limitations or mismatches.

A filename, search snippet, prompt, or commit message alone is not proof that an asset is correct.

**END — ASSET MANAGEMENT v1.0**