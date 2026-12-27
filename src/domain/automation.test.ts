import { describe, expect, it } from 'vitest'
import { canSubmitGenerationAttempt, createAutomationRun, evaluateAutomation, getNextAutomationAction, type AutomationContext, type GenerationAttempt } from './automation'
import type { StoryDocument } from './storyboard'
import type { ProductionPlan } from './videoProduction'
import { QC_ITEMS } from './continuityQc'

const story: StoryDocument = {
  id: 'story-1', projectId: 'project-1', title: 'Test', logline: 'line', hook: 'hook',
  synopsis: 'synopsis', script: 'script', punchline: 'end', aspectRatio: '9:16',
  parts: [], updatedAt: '2026-01-01T00:00:00.000Z',
  scenes: [{ id: 'scene-1', sceneNumber: 1, title: 'Scene', location: 'home', action: 'uncle reacts', dialogue: '', sfx: 'No extra SFX', camera: 'wide', startFrame: 'start', endFrame: 'end', continuityNotes: 'same look' }],
}
const plan: ProductionPlan = {
  id: 'plan-1', projectId: 'project-1', aspectRatio: '9:16', resolution: '1080x1920',
  updatedAt: '2026-01-01T00:00:00.000Z',
  clips: [{ id: 'clip-1', partId: 'part-1', sequenceNumber: 1, durationSeconds: 8, status: 'generated', toolName: 'Manual tool', sourceFileName: 'clip.mp4', startFrameRef: 'start', endFrameRef: 'end', notes: '' }],
}
const completeContext: AutomationContext = {
  story, plan, promptsByPart: { 'part-1': 'prompt' }, promptApprovedByPart: { 'part-1': true }, importedAssetIdsByPart: { 'part-1': 'asset-1' },
  qcChecks: Object.fromEntries(QC_ITEMS.map(item => [item.id, true])),
  audioReviewed: true, assemblyReviewed: true, finalExportAssetId: 'final.mp4',
  finalDurationSeconds: 48, finalAspectRatio: '9:16', finalResolution: '1080x1920', finalNoBgmConfirmed: true,
}
const attempt: GenerationAttempt = {
  id: 'attempt-1', partId: 'part-1', toolProfileId: 'tool-1', accessMode: 'OFFICIAL_API',
  status: 'prepared', promptVersionId: 'prompt-v1', costApproved: false, createdAt: '2026-01-01T00:00:00.000Z',
}

describe('automation workflow engine', () => {
  it('starts with story as the first ready stage', () => {
    const run = createAutomationRun('project-1', 'story-1', 'run-1')
    expect(getNextAutomationAction(run)).toEqual({ stage: 'story', status: 'ready' })
  })
  it('does not complete when required project material is missing', () => {
    const run = evaluateAutomation(createAutomationRun('project-1', 'story-1', 'run-1'), {})
    expect(run.status).not.toBe('complete')
    expect(run.stages.story.status).toBe('ready')
    expect(run.stages.clip_generation.status).toBe('blocked')
  })
  it('does not complete the prompt stage until each part is explicitly reviewed', () => {
    const context = { ...completeContext, promptApprovedByPart: {} }
    const run = evaluateAutomation(createAutomationRun('project-1', 'story-1', 'run-1'), context)
    expect(run.stages.prompts.status).toBe('ready')
    expect(run.stages.clip_generation.status).toBe('blocked')
    expect(run.status).not.toBe('complete')
  })
  it('keeps audio blocked until clips are imported and continuity QC passes', () => {
    const context = { ...completeContext, importedAssetIdsByPart: {} }
    const run = evaluateAutomation(createAutomationRun('project-1', 'story-1', 'run-1'), context)
    expect(run.stages.continuity.status).toBe('blocked')
    expect(run.stages.audio.status).toBe('blocked')
  })
  it('does not accept an asset reference when the clip source filename is missing', () => {
    const context = { ...completeContext, plan: { ...plan, clips: [{ ...plan.clips[0], sourceFileName: '' }] } }
    const run = evaluateAutomation(createAutomationRun('project-1', 'story-1', 'run-1'), context)
    expect(run.stages.clip_generation.status).toBe('ready')
    expect(run.stages.continuity.status).toBe('blocked')
  })
  it('completes only when every pipeline gate has evidence', () => {
    const run = evaluateAutomation(createAutomationRun('project-1', 'story-1', 'run-1'), completeContext)
    expect(run.status).toBe('complete')
    expect(run.finalExportAssetId).toBe('final.mp4')
    expect(run.stages.final_review.status).toBe('complete')
  })
  it('blocks an unverified official API adapter', () => {
    expect(canSubmitGenerationAttempt(attempt, false).allowed).toBe(false)
  })
  it('requires explicit cost approval for official API generation', () => {
    expect(canSubmitGenerationAttempt({ ...attempt, costApproved: true }, true).allowed).toBe(true)
    expect(canSubmitGenerationAttempt(attempt, true).reason).toContain('cost approval')
  })
  it('does not pretend manual handoff was submitted by the Studio', () => {
    expect(canSubmitGenerationAttempt({ ...attempt, accessMode: 'MANUAL', status: 'submitted' }, false).allowed).toBe(false)
  })
  it('does not complete final review for invalid duration or format', () => {
    const run = evaluateAutomation(createAutomationRun('project-1', 'story-1', 'run-1'), { ...completeContext, finalDurationSeconds: 20 })
    expect(run.status).not.toBe('complete')
    expect(run.stages.final_review.status).toBe('ready')
  })
})
