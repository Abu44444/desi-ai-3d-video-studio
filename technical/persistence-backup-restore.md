# PERSISTENCE, BACKUP & RESTORE SPECIFICATION

**Document:** Persistence and Backup Contract  
**Version:** 1.0  
**Status:** MVP IMPLEMENTED — DEVICE ACCEPTANCE PENDING  
**Related:** MVP Stack Decision; Core Data Model

## 1. PERSISTENCE APPROACH

The current MVP uses native browser IndexedDB (not Dexie) for projects, stories, prompts, QC records, production plans, and local asset blobs.

Store records such as projects, episodes, characters, assets metadata, prompts, production parts, attempts, reviews, approvals, and export records in IndexedDB.

Do not assume that a browser database is permanent, synchronized, or backed up. It is local to the browser profile/device unless a separately approved sync feature is implemented.

## 2. MEDIA FILE HANDLING

- Keep large image, audio, and video binaries separate from ordinary metadata records where practical.
- Asset records store stable IDs, file names, MIME types, sizes, dimensions/duration when measured, checksums when available, and availability status.
- For the MVP, prefer user-selected files and explicit import/export over silent uploads.
- If binary blobs are stored in IndexedDB for a tested workflow, enforce size limits and provide clear storage warnings.
- A missing external media file must be marked MISSING or EXTERNAL_REFERENCE, not silently treated as available.

## 3. BACKUP FORMAT

Use a portable ZIP archive with:
- `manifest.json`: archive format version, creation time, app/schema version, included item counts, and media inclusion mode.
- `project.json`: project metadata and related records in a versioned portable schema.
- `media/`: optional included media files, preserving stable asset IDs through manifest mappings.
- `checksums.json`: checksums for included files when supported.

The current implementation exports JSON backup v4 (including locally stored assets as byte arrays) and project ZIP package v2. ZIP packages include the selected project, linked stories, production plan, project-scoped video assets, and the global CH-001 character sheet.

## 4. RESTORE FLOW

1. User selects a backup file.
2. App checks file type, archive structure, declared version, file count, and size limits.
3. App validates JSON against the declared schema.
4. App checks ID collisions and missing media references.
5. App shows a restore preview and warnings before writing.
6. App creates a safety snapshot of current local data where feasible.
7. User confirms restore/merge behavior.
8. App imports records and media in a controlled transaction/batched process.
9. App verifies record counts and available checksums.
10. App reports success, partial restore, or failure with actionable details.

Never silently overwrite an existing project. Provide an explicit replace or merge choice after showing the affected project identity.

## 5. BACKUP POLICY AND USER WARNINGS

- Prompt users to export backups regularly and before device/browser changes.
- Keep irreplaceable approved reference images in a separate user-controlled backup location.
- Do not claim automatic backup or cloud sync.
- Do not send backup files to a server by default.
- Do not include credentials, tokens, or secrets in any archive.
- A backup is only considered restore-tested after a successful test restore.

## 6. ACCEPTANCE TESTS

- Export metadata-only JSON and restore it.
- Export ZIP with media and restore it.
- Detect malformed JSON, malformed ZIP, unsupported schema versions, and missing media.
- Detect duplicate IDs and prevent silent overwrite.
- Verify checksums when present.
- Confirm that an interrupted import does not leave the database in an inconsistent state.
- Confirm that the user can see exactly which media is included or omitted.

**END — PERSISTENCE, BACKUP & RESTORE SPECIFICATION v1.0**