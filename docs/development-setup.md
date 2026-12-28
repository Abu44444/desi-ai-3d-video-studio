# DEVELOPMENT SETUP

## Requirements
- Node.js 20 or newer
- npm
- Git

## Run locally
1. Clone the repository.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open the local Vite URL shown in the terminal.

## Checks
- `npm test` runs the unit tests.
- `npm run build` performs TypeScript checking and creates the production build.
- `npm run preview` previews a completed production build.

## Current Phase 3 scope
The current Phase 3 branch includes project and story persistence, prompt templates, manual continuity QC, JSON backup/restore, ZIP production packages, and a Video Production timeline with local clip-file import. It does not include authentication, cloud sync, provider APIs, multi-track editing, or final MP4 rendering.

## Important repository note
The GitHub repository is public. Do not commit private videos, personal media, credentials, API keys, or confidential exports. The approved CH-001 character-sheet binary is not included by this app-shell change.

## Device verification
CI build and domain tests are run through GitHub Actions. The app has not yet been acceptance-tested on the user's Android device; do not claim device compatibility until navigation, IndexedDB persistence, file import, backup/restore, and ZIP flows are tested there.
