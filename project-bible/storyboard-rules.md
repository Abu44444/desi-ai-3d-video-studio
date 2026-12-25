# STORYBOARD & SHOT-PLANNING RULES

**Document:** Storyboard Rules  
**Version:** 1.1  
**Status:** FOUNDATION STANDARD — ALIGNED WITH MASTER PROJECT BIBLE v1.4  
**Project:** Desi AI 3D Video Studio  
**Primary Character:** गट्टू चाचा / CH-001

## 1. PURPOSE

A storyboard is the visual and timing plan for a story before generation or filming. It must communicate what the audience sees and hears, and must remain usable across different AI tools and manual workflows.

A storyboard is a planning artifact. It is not proof that a shot has been generated, approved, or technically achieved.

## 2. STORY-LEVEL REQUIREMENTS

Every short should identify:
- Working title and version.
- One-sentence premise.
- Main comic situation or conflict.
- Hook, setup, escalation, punchline, and ending.
- Target total duration: 45–60 seconds.
- Planned production parts: maximum 6; each no longer than 10 seconds.
- Main character and any supporting characters.
- Intended audience takeaway or joke payoff.

The story structure is flexible. Do not force equal durations or add filler to reach the maximum.

## 3. SHOT / PART PLANNING FIELDS

For every shot or production part, record the applicable fields:

1. Shot / part ID and version.
2. Intended duration.
3. Story purpose.
4. Location and time of day.
5. Character(s) and identity IDs.
6. Starting pose, position, and screen direction.
7. Action, movement, and expression.
8. Camera framing, angle, and movement.
9. Background, lighting, and visual treatment.
10. Props and their state / owner.
11. Dialogue, speaker, and delivery.
12. Ambience and sound effects.
13. Start-frame and end-frame requirements, if supported.
14. Reference assets and their versions.
15. Selected generation / editing tool, if already chosen.
16. Tool limitations and fallback method.
17. Continuity risks and negative constraints.
18. Review status and reviewer notes.

Use only fields relevant to the shot; do not create needless paperwork.

## 4. TIMING AND PART LIMITS

- Final assembled duration must be 45–60 seconds.
- Maximum 6 production parts.
- Each part must be 10 seconds or shorter.
- Individual parts may be shorter than 10 seconds.
- Sum the actual planned durations and check the final exported duration.
- Dialogue must fit natural speaking speed and available screen time.
- Do not assume a platform supports the requested duration until its current capability is checked.

## 5. VISUAL AND CHARACTER CONTINUITY

- Use the approved CH-001 character reference and character rules.
- Preserve face, hair, beard, curled moustache, costume, proportions, and defining silhouette.
- Maintain location, lighting logic, prop state, screen direction, and action progression.
- Track left/right hand occupancy and prop transfers whenever relevant.
- Record start and end states so adjacent parts can connect.
- When supported, use the actual previous output's end frame as the next part's start reference.
- Use intermediate references only when they improve continuity.
- When combining tools, perform an additional cross-tool review.

## 6. CAMERA AND SCREEN DIRECTION

- Record camera position and subject movement clearly.
- Maintain a consistent screen direction unless a deliberate transition is planned.
- Avoid accidental axis reversals that make movement or eyelines confusing.
- Specify whether a camera move is a pan, tilt, dolly, tracking move, or static shot.
- Do not request camera controls that the selected tool cannot reliably provide; document limitations.

## 7. AUDIO PLANNING — NO BGM

- **NO BACKGROUND MUSIC in any scene or final video.** Do not request, generate, import, or retain music, songs, instrumental beds, or AI-generated music.
- Permitted audio: dialogue, natural ambience, environmental sound, foley, and scene-specific SFX only.
- Plan funny SFX scene by scene, not as a generic layer across the whole video. Match each cue to a visible action, facial reaction, reveal, pause, transition, or punchline.
- Possible accents include a quick pop, boing, spring, squeak, whoosh, soft thud, tiny bell, or puzzled reaction sound. Choose only what fits; do not force an effect into every beat.
- For each useful SFX, record cue, trigger/action, approximate timing, duration/level where known, and purpose. If none is useful, write **“No extra SFX — natural sound/dialogue only.”**
- Dialogue always takes priority. SFX must not mask speech, clutter the mix, or spoil comedic timing.
- Natural ambience must remain non-musical; do not use rhythmic ambience or loops to bypass the no-BGM rule.
- Check generated/imported clips and the final export for unwanted or automatically added BGM. Any BGM makes the audio check FAIL until removed.
- Use original or properly licensed SFX; do not copy another creator's signature sound design.
- Follow [Scene-by-Scene Audio & Comedic SFX Rules](audio-sfx-rules.md).

## 8. PROMPT HANDOFF

The storyboard is the source plan. Adapt its instructions to the selected engine or manual workflow:
- Do not assume prompts are portable unchanged between tools.
- Preserve all locked character and story constraints.
- Separate required actions from optional style suggestions.
- State tool limitations and practical fallbacks.
- Do not start image or video generation without explicit user authorization.

## 9. REVIEW GATES

**Gate A — Storyboard review:** Story logic, duration, action, dialogue, and continuity plan are coherent.

**Gate B — Prompt review:** The prompt accurately represents the approved storyboard and is adapted to the selected tool.

**Gate C — Output review:** The actual generated / edited output is inspected; prompt review alone cannot pass this gate.

Use statuses from the Master Bible: DRAFT, AWAITING REVIEW, APPROVED, GENERATED, VERIFIED, FAILED, NOT VERIFIED.

## 10. CHANGE CONTROL

- Give every approved storyboard a version.
- Record material changes and why they were made.
- Do not silently change approved dialogue, character design, story outcome, or production constraints.
- A new generation requires its own explicit authorization even when the storyboard is approved.

## 11. AUTHORIZATION AND COST SAFETY

- A storyboard or prompt approval does not itself authorize generation.
- Do not start image or video generation without explicit user authorization for that specific generation.
- Do not initiate paid or chargeable actions without explicit user approval.
- Do not imply that a tool integration, export, or automated action succeeded unless its result was actually checked.

**END — STORYBOARD RULES v1.1**