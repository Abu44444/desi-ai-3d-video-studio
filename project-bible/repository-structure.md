# REPOSITORY STRUCTURE & FILE GOVERNANCE

**Document:** Repository Structure  
**Version:** 1.0  
**Status:** FOUNDATION STANDARD — ALIGNED WITH MASTER PROJECT BIBLE v1.3

## 1. CURRENTLY VERIFIED DOCUMENTS

The following paths were fetched successfully from the default branch during the Foundation Audit:

- `README.md`
- `project-bible/master-bible.md`
- `project-bible/character-rules.md`

The following Foundation Audit documents are being added in this phase:

- `project-bible/storyboard-rules.md`
- `project-bible/asset-management.md`
- `project-bible/repository-structure.md`
- `project-bible/foundation-audit.md`
- `assets/characters/CH-001/README.md`

This is an evidence-based list, not a complete Git tree export. GitHub code search did not return a reliable directory listing during this audit.

## 2. RESPONSIBILITY OF EACH AREA

| Area | Responsibility |
|---|---|
| `project-bible/` | Canonical rules, governance, and audit records |
| `assets/characters/` | Character identity references and registries |
| `assets/locations/` | Approved location references |
| `assets/props/` | Approved prop references |
| `projects/episodes/` | Episode-specific source plans and metadata |
| `prompts/` | Versioned engine-adapted prompts |
| `production/storyboards/` | Storyboards and shot plans |
| `production/generated-parts/` | Generated / edited parts with provenance |
| `production/edit-projects/` | Manual editor project files |
| `audio/` | Dialogue, ambience, sound effects, approved music |
| `exports/review/` | Review exports, not final approved masters |
| `exports/approved-masters/` | Final approved deliverables |
| `reports/` | QC, continuity, and production reports |

## 3. REPOSITORY RULES

1. Keep the Master Project Bible as the controlling source for locked project decisions.
2. Keep README concise and link to detailed project documents.
3. Use relative links for documents within this repository.
4. Do not duplicate conflicting rules across files; link to the canonical rule when possible.
5. Keep generated outputs separate from approved masters.
6. Do not place unreviewed generated media in approved directories.
7. Never commit secrets, credentials, API keys, or private personal information.
8. Do not claim a folder, automation, or integration exists until verified.
9. Preserve commit history; use descriptive commit messages.
10. Use versioned documents and assets; do not silently overwrite approved material.

## 4. CHANGE PROCESS

- Read the current file and its current SHA before editing.
- Make one logical change per commit where practical.
- Include a meaningful commit message.
- Re-fetch the updated file after writing.
- Verify key rules and links after the change.
- If a write conflicts with a newer commit, re-fetch and reconcile; do not force-overwrite.

## 5. STATUS DISCIPLINE

A successful GitHub write proves that a file was committed. It does not prove that the entire product is implemented or tested.

Use NOT VERIFIED when the full tree, binary asset, API integration, or runtime behavior could not be inspected.

**END — REPOSITORY STRUCTURE v1.0**