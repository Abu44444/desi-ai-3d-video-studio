# End-to-End Video Production Automation

**Status:** Workflow workspace and local persistence implemented; CI verified. Full automatic generation/rendering is intentionally not claimed.

## Implemented pipeline

1. **Story and storyboard:** uses the saved project-linked story and scenes.
2. **Per-part prompt handoff:** builds a distinct text prompt for each production clip using its storyboard scene, dialogue, location, camera, frame references, continuity notes and SFX. User may add shared instructions. The Prompt stage remains incomplete until every production part has an explicit saved prompt-review confirmation; merely constructing prompt text does not pass the gate.
3. **External generation:** user chooses any AI tool and manually submits the prompt; imported clips are linked to the production timeline. No provider is assigned by the Studio.
4. **Continuity and animation quality QC:** requires every configured manual QC item to be checked, including character identity, acting/anatomy, motion, temporal stability, materials/render detail, lighting and composition. This is a human evidence checklist, not automated visual inspection.
5. **Audio review:** records human confirmation that audio/SFX were reviewed and the no-background-music rule was followed.
6. **Assembly review:** records that the user assembled and reviewed the clips in an external editor.
7. **Final export:** imports the final video file and records duration, aspect ratio and resolution. The gate checks the file reference and entered metadata; it does not inspect the video stream to prove those values.

Automation runs persist in IndexedDB (database version 6), survive refresh, are deleted with their project, and are included in validated version-5 JSON backups. Legacy backup versions 1–4 remain supported.

## Provider and cost safety

- MANUAL and FILE_HANDOFF mean the user operates the external tool.
- OFFICIAL_API is allowed only after a documented adapter is verified and any chargeable action has explicit cost approval.
- No scraping, credential sharing, undocumented endpoints, hidden retries, paid services, or unapproved generation.
- The Studio never reports a manual handoff as an API submission.

## Explicit limitations

- No direct Gemini, Google Flow or other provider website automation in this build.
- Prompt review confirmations are stored per production part in the existing Automation Run record; old runs without confirmations safely remain incomplete at the Prompt gate.
- No in-app MP4 rendering, multi-track editing, transitions, audio mixing, automatic video/audio inspection, or proof of final stream metadata.
- Final video assembly happens in an external editor; the Studio manages handoff, evidence and checks.
- Physical Android acceptance must still be completed on a real device.

## CI evidence

The workflow runs unit tests and TypeScript/Vite build on feature branches and PRs targeting the phase-3 branch family. The passing run is tied to the current commit in GitHub Actions; any later code change requires a fresh passing run.

