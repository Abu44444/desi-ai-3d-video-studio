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

## 3. IMPLEMENTED BACKUP FORMATS

- JSON backup v4: projects, stories, prompt templates, manual QC records, production plans, and locally stored asset blobs encoded as byte arrays.
- Project ZIP package v2: `manifest.json`, `README.txt`, and media files under `media/`. Includes the selected project, linked stories, its production plan, project-scoped video assets, and the global CH-001 character sheet.
- ZIP reader supports uncompressed entries only, validates CRC and local/central filenames, rejects unsafe paths and duplicate paths, and enforces a 100 MB archive limit.
- Individual ZIP media imports are limited to 50 MB.

## 4. IMPLEMENTED RESTORE BEHAVIOR

1. User selects a JSON or ZIP backup.
2. App enforces file/archive size and format/version limits.
3. App parses and preflight-validates required records, IDs, project links, asset paths, and available checksums.
4. App rejects malformed or inconsistent data before writing.
5. App writes all records for that import in one IndexedDB transaction.
6. IndexedDB rolls back the transaction if a write fails; the app reports success or an error.

Same-ID records are updated. The MVP does not yet provide an import conflict preview, automatic pre-import snapshot, or user-selectable merge/replace mode. Users should download a backup before importing.

## 5. BACKUP POLICY AND USER WARNINGS

- Prompt users to export backups regularly and before device/browser changes.
- Keep irreplaceable approved reference images in a separate user-controlled backup location.
- Do not claim automatic backup or cloud sync.
- Do not send backup files to a server by default.
- Do not include credentials, tokens, or secrets in any archive.
- A backup is only considered restore-tested after a successful test restore.

## 6. REMAINING ACCEPTANCE TESTS

These workflows still require manual Android/browser acceptance; GitHub domain tests do not replace them.

- Export and restore JSON v4 with stories, prompts, QC, production plans, and assets.
- Export and restore ZIP v2 with video media and CH-001 reference.
- Test malformed JSON, malformed ZIP, unsupported schema versions, missing media, and corrupted CRC values through the UI.
- Confirm duplicate IDs and same-ID update behavior are clearly explained to the user before import.
- Confirm an interrupted import does not leave the database in an inconsistent state.
- Confirm the user can identify exactly which media is included or omitted.

**END — PERSISTENCE, BACKUP & RESTORE SPECIFICATION v1.0**
