# PROJECT IMPORT & EXPORT SPECIFICATION

**Document:** Import and Export Contract  
**Version:** 1.0  
**Status:** PROPOSED — AWAITING USER SIGN-OFF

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

Do not promise support for every codec, container variant, or maximum file size until tested on the target device/browser.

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

## 6. ACCEPTANCE TESTS

- Round-trip export/import preserves stable IDs and relationships.
- Metadata-only export clearly identifies omitted media.
- ZIP export includes only user-selected media.
- Malformed or suspicious archives are rejected safely.
- Import preview lists conflicts before mutation.
- Imported attempts retain prompt/tool provenance when supplied.
- User can cancel before final import.
- No import action silently overwrites existing approved assets.

**END — PROJECT IMPORT & EXPORT SPECIFICATION v1.0**