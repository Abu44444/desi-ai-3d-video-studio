# Animation Quality System & Reference Benchmark

**Version:** 1.0  
**Status:** IMPLEMENTED AS A MANUAL ACCEPTANCE STANDARD — ACTUAL OUTPUT BENCHMARK NOT VERIFIED  
**Applies to:** Desi AI 3D Video Studio / Gattu Chacha and other approved projects

## 1. Purpose and limits

This standard gives every generated clip and assembled video a repeatable visual-quality review. It is engine-independent: any AI tool, mixed-tool workflow, or manual workflow may be used.

The Studio currently stores human QC confirmations. It does **not** inspect video frames, measure motion, compare faces, detect flicker, or score image quality automatically. A checked item means a reviewer inspected the actual media and found it acceptable; it is not a machine-generated claim.

## 2. Reference benchmark

The user's nominated quality reference is the uploaded video `1000323705.mp4`. The remembered target characteristics are:

- Cinematic semi-realistic / anime-inspired 3D realism.
- Natural-looking face and skin, with detailed hair and fabric.
- Atmospheric particles and environmental depth where appropriate to the scene.
- Intentional cinematic lighting and controlled colour contrast.
- Shallow depth of field when it supports the shot.
- Polished composition and stable character identity across frames.

These characteristics are a target description, not proof that the source file or any new output was inspected in this audit. If the reference video is not available to the reviewer, benchmark comparison must be marked **NOT VERIFIED**. Do not invent frame-level observations or claim an output matches it.

## 3. Required review dimensions

Review the actual clip at normal playback speed and inspect representative frames, including the beginning, middle, end, and transitions. Review adjacent clips together.

| Dimension | What to inspect | Fail examples |
|---|---|---|
| Character identity | Face, age impression, hair, beard, moustache, costume, proportions, accessories | Face drift, costume changes, identity mismatch |
| Acting and expression | Eye direction, facial expression, gesture clarity, pose and readable emotion | Frozen expression, mismatched gesture, unreadable acting |
| Anatomy | Hands, fingers, limbs, face geometry and body proportions | Extra/missing digits, warped limbs, facial distortion |
| Motion | Natural movement, contact with objects, weight, timing and motion continuity | Sliding, teleporting, broken contact, unnatural acceleration |
| Temporal stability | Frame-to-frame identity, shape, texture, lighting and prop stability | Flicker, morphing, jitter, sudden object changes |
| Materials and detail | Skin, hair, beard, cloth, surfaces, texture and fine detail | Plastic look, smeared detail, inconsistent materials |
| Lighting and colour | Exposure, shadow direction, colour contrast, depth and scene readability | Clipping, unexplained lighting jumps, muddy subject |
| Composition and camera | Framing, subject scale, focus, screen direction and camera movement | Accidental axis flip, lost subject, unstable framing |
| Background and props | Location layout, fixed objects, prop ownership/state and environmental continuity | Background mutation, disappearing or duplicated props |
| Audio-visual sync | Dialogue/lip sync, ambience, SFX timing and loudness; no BGM | Lip-sync mismatch, masked dialogue, unwanted music |

## 4. Rating and decision

Use one result for every applicable dimension:

- **PASS:** inspected evidence meets the approved reference and project requirements.
- **FAIL:** an observable defect remains; correct it before approval.
- **NOT VERIFIED:** the media/reference was unavailable or was not inspected.

Never convert NOT VERIFIED into PASS. Prompt quality, generation settings, or a successful render job do not prove output quality.

A clip may be marked approved only when every applicable dimension is PASS and there are no unresolved critical defects in character identity, anatomy, motion, temporal stability, or continuity. The full assembled video must also be reviewed; passing individual clips does not guarantee a coherent final edit.

## 5. Existing Studio checklist mapping

The Workflow QC checklist stores binary human confirmations in the project's local QC record. The expanded checks cover character identity, voice, location, props, camera axis, frame continuity, audio, duration, format, approval, acting, anatomy, motion, temporal stability, rendering detail, lighting, and composition.

The percentage displayed by the app is the fraction of checklist items marked complete. It is a **checklist completion percentage**, not an objective AI quality score or a guarantee of cinematic quality.

## 6. Gattu Chacha identity lock

For CH-001, the approved Character Sheet remains the controlling identity reference. Preserve the approved face, dark wavy black-and-white hair, white beard, curled white moustache, mustard kurta, white dhoti, white gamcha, brown shoes, body proportions and recognizable silhouette. Do not substitute a similar generated image or redesign the character.

If the approved sheet is not available for direct comparison, mark character-reference comparison **NOT VERIFIED**.

## 7. Clip-to-clip and final-video review

For each adjacent pair:

1. Compare the outgoing end state and incoming start state.
2. Check pose, face direction, screen position, costume, prop/hand occupancy, background, lighting and camera axis.
3. Play both clips consecutively and check voice, ambience, SFX and loudness continuity.
4. Review the complete assembled video for pacing, transitions, audio balance and unintended BGM.
5. Record defects and re-review after correction.

The Studio does not currently perform these comparisons automatically. They remain human review steps.

## 8. Status of this implementation

- Manual checklist expanded in the app: **IMPLEMENTED**.
- Checklist progress persistence through existing project QC storage: **IMPLEMENTED**.
- Repeatable benchmark criteria and PASS / FAIL / NOT VERIFIED policy: **DOCUMENTED**.
- Automated frame analysis, objective visual scoring, lip-sync detection, audio analysis and reference-video comparison: **NOT IMPLEMENTED**.
- Inspection of the actual reference video and current generated outputs: **NOT VERIFIED** until those media are available and reviewed.

**END — ANIMATION QUALITY SYSTEM v1.0**
