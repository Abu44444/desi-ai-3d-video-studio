# ANDROID DEVICE ACCEPTANCE CHECKLIST

**Project:** Desi AI 3D Video Studio  
**Target:** Android phone, current stable Chrome or another Chromium-based browser  
**Build under test:** Phase 3 branch `phase-3/mvp-app-shell`  
**Status:** PARTIALLY VERIFIED ON USER'S ANDROID DEVICE — REMAINING CHECKS PENDING

> This checklist is not evidence that the app has passed on a physical phone. Record each result on the actual device. Do not enter personal or confidential media into a public test environment.

## A. Before testing

1. Wait for the **Android Preview (GitHub Pages)** workflow to finish successfully. Then open the project preview URL: `https://abu44444.github.io/desi-ai-3d-video-studio/`. If GitHub Pages is not enabled for the repository, an administrator must open **Settings → Pages** and set **Build and deployment → Source: GitHub Actions**, then rerun the workflow. Do not mark any test PASS until the page actually loads on the phone.
2. Use the same browser profile for all persistence tests.
3. Keep one small, non-sensitive MP4 test clip available (preferably under 10 MB) and one small image to test the character reference.
4. Do not use the only copy of important project data. Export a backup before restore or delete tests.
5. Record phone model, Android version, browser name/version, and the build/commit being tested.

## B. Responsive layout and navigation

| ID | Action | Expected result |
|---|---|---|
| AND-01 | Open the app in portrait orientation. | No horizontal page overflow; primary navigation and content remain usable. |
| AND-02 | Visit Home, Projects, Stories, Prompts, Video, Characters, Workflow, and Settings. | Each section opens without a blank screen or uncaught error. |
| AND-03 | Rotate to landscape, then return to portrait. | Layout remains usable and returns to portrait without losing the current form state. |
| AND-04 | Scroll long forms and open the on-screen keyboard. | Inputs remain visible and can be edited; save controls remain reachable. |

## C. Local data and persistence

| ID | Action | Expected result |
|---|---|---|
| AND-05 | Create a project with a name and valid six-part durations. Save it. | Success message appears and project is listed. |
| AND-06 | Refresh the browser and reopen the project. | Project fields and part durations persist. |
| AND-07 | Create a story linked to that project, add a scene, and save. Refresh and reopen. | Story and scene data persist and remain linked to the project. |
| AND-08 | Save a custom prompt. Refresh the page. | Custom prompt remains available. |
| AND-09 | Tick one or more manual QC checks. Refresh the page. | Checked states and progress remain saved. |
| AND-10 | Open Video Production for the project, edit clip notes/status, save, refresh, and reopen. | Production plan and clip metadata persist. |

## D. Media, backup, and ZIP

| ID | Action | Expected result |
|---|---|---|
| AND-11 | Import a small non-sensitive video into a clip. | File is accepted within the 50 MB per-file limit and associated with the intended clip. |
| AND-12 | Export JSON backup. | Browser downloads `desi-studio-backup.json`. |
| AND-13 | Export the project's ZIP production package. | ZIP downloads and contains a manifest, README, and only the selected project's package media plus global CH-001 reference if present. |
| AND-14 | Create a second throwaway project, then import the JSON backup. | Imported records appear; same-ID records are updated as documented. |
| AND-15 | Import the ZIP package. | Project, linked story, production plan, and packaged assets are restored. |
| AND-16 | Try a clearly unsupported or corrupted test file. | Import fails with a visible error and existing records remain unchanged. Do not use a valuable backup for this test. |

## E. Delete and recovery

| ID | Action | Expected result |
|---|---|---|
| AND-17 | Delete the throwaway project. | Confirmation is shown; its dependent stories, production plan, QC record, and project-scoped assets are removed. |
| AND-18 | Refresh and inspect the remaining project. | Other projects and their data remain intact. |
| AND-19 | Close and reopen the browser, then revisit the app. | Local records remain available in the same browser profile. |

## F. Pass criteria

- All critical data flows AND-05 through AND-19 pass.
- No crash, blank screen, unrecoverable import error, or cross-project media leak.
- The downloaded JSON and ZIP files are present and can be re-imported.
- No test is marked PASS without being performed on the phone.

Any failed or blocked test must include:
- Test ID.
- Expected result and actual result.
- Phone model / Android version / browser version.
- Screenshot or short screen recording with personal data hidden.
- Exact reproduction steps.

## G. Result sheet

| Test ID | Result (PASS / FAIL / BLOCKED / NOT RUN) | Notes |
|---|---|---|
| AND-01 to AND-04 | PARTIAL | Earlier portrait and keyboard checks observed; rotation and full navigation recheck pending. |
| AND-05 | PASS | User confirmed project save and refresh persistence. |
| AND-06 | PASS | User confirmed project data remains after refresh and can be reopened. |
| AND-07 | PASS | User confirmed saved Story remains in list after refresh and opens with all fields populated. Latest build also auto-restores the last opened Story. |
| AND-08 to AND-09 | NOT RUN | Prompt and QC refresh persistence still need device checks. |
| AND-10 | NOT RUN | Production Plan restoration code is implemented; device test pending. |
| AND-11 to AND-16 | NOT RUN | |
| AND-17 to AND-19 | NOT RUN | |

**Final device status:** PARTIAL — AND-05, AND-06, AND-07 user-confirmed; remaining checks pending.

**END — ANDROID DEVICE ACCEPTANCE CHECKLIST v1.0**
