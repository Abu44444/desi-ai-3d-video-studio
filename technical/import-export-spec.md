# PROJECT IMPORT & EXPORT SPECIFICATION

**Document:** Import and Export Contract  
**Version:** 1.0  
**Status:** MVP SUBSET IMPLEMENTED — SEE LIMITATIONS

## 1. GOAL

Make project records portable across devices and tools, with a manual-first file handoff workflow. The Studio must not depend on a specific AI generation provider.

## 2. SUPPORTED MVP FORMATS

| Format | Purpose | MVP requirement |
|---|---|---|
| JSON | Project metadata exchange | Required |
| ZIP | Metadata plus optional media bundle | Required |
| PNG/JPEG/WebP | Image references | Accept after validation |
| MP4/WebM | Video parts and exports | Record/import as files; playback/codec support must be tested |
| MP3/WAV/M4A | Audio assets | Record/import as files; codec support must be tested |
| TXT/Markdown | Prompts, scripts, notes | Required |

The current ZIP implementation supports uncompressed entries only, has a 100 MB archive limit and a 50 MB per-asset import limit. Browser/device codec playback has not been verified.

## 3. EXPORT CONTENT

A project export should include:
- schema and archive format versions;
- project and episode metadata;
- character and asset registry records;
- stories, storyboards, prompts, production parts, attempts, reviews, approval events, cost records, and export records;
- references to files that are not included;
- optional selected media binaries;
- integrity checksums where available.

Export must not include API keys, passwords, cookies, or other secrets.

## 4. IMPORT VALIDATION

Before accepting an import:
- validate extension and actual content type where possible;
- enforce configurable file and archive size limits;
- reject path traversal and unsafe archive paths;
- reject executable content from automatic execution;
- validate schema version and required fields;
- preserve unknown fields where safely possible, or report them before migration;
- validate references between records;
- detect duplicate IDs and filename collisions;
- do not trust metadata claims about dimensions, duration, source, approval, or cost until checked.

## 5. MANUAL TOOL HANDOFF

The Studio may prepare a prompt package containing prompt text, negative constraints, reference asset list, requested output settings, and production-part ID.

The user opens their chosen external tool, performs the work, downloads the output, and imports it into the matching production part.

The Studio must record the selected tool and attempt only when the user supplies or confirms that information. It must not claim that it submitted, monitored, or received a generation job when the workflow was manual.

## 6. REMAINING ACCEPTANCE TESTS

- Complete round-trip export/import tests in the actual Android browser.
- Verify ZIP media and CH-001 character-sheet restoration on-device.
- Add an import conflict preview and user-selectable merge/replace behavior in a future version.
- Add a cancel-before-commit UI state; current imports commit after preflight validation when the user selects the file.
- Same-ID records currently update existing records; this is documented behavior, not a no-overwrite guarantee.
- Verify imported files, MIME types, playback behavior, and browser storage limits on the target device.

**END — PROJECT IMPORT & EXPORT SPECIFICATION v1.0**
