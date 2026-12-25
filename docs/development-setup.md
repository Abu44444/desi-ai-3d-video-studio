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
The first commit establishes a responsive React application shell and a small set of pure domain rules. It does not yet implement project persistence, authentication, cloud sync, media upload, backup/restore, provider APIs, or video editing.

## Important repository note
The GitHub repository is public. Do not commit private videos, personal media, credentials, API keys, or confidential exports. The approved CH-001 character-sheet binary is not included by this app-shell change.

## Device verification
The app has not yet been run on the user's Android device. Do not claim mobile-browser compatibility until the dev server/build and file-handling flows have been tested on that device.
