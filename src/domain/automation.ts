import type { StoryDocument } from './storyboard'
import type { ProductionPlan } from './videoProduction'
import { PROJECT_RULES } from './projectRules'
import { QC_ITEMS } from './continuityQc'

export type ToolAccessMode = 'MANUAL' | 'FILE_HANDOFF' | 'OFFICIAL_API' | 'UNAVAILABLE'
export type WorkflowStage =
  | 'story'
  | 'storyboard'
  | 'prompts'
  | 'clip_generation'
  | 'continuity'
  | 'audio'
  | 'assembly'
  | 'final_review'
export type StageStatus = 'blocked' | 'ready' | 'in_progress' | 'complete' | 'failed'
export type StageRecord = { status: StageStatus; completedAt?: string; evidence: string[]; note: string }
export type GenerationAttempt = {
  id: string
  partId: string
  toolProfileId: string
  accessMode: ToolAccessMode
  status: 'prepared' | 'submitted' | 'generated' | 'imported' | 'failed' | 'cancelled'
  promptVersionId: string
  outputAssetId?: string
  externalJobId?: string
  costApproved: boolean
  createdAt: string
}
export type AutomationRun = {
  id: string
  projectId: string
  storyId: string
  status: 'active' | 'blocked' | 'complete'
  stages: Record<WorkflowStage, StageRecord>
  attempts: GenerationAttempt[]
  finalExportAssetId?: string
  promptApprovals?: Record<string, boolean>
  manualChecks?: { audioReviewed: boolean; assemblyReviewed: boolean; finalNoBgmConfirmed: boolean; finalDurationSeconds: number; finalAspectRatio: string; finalResolution: string }
  updatedAt: string
}
export type AutomationContext = {
  story?: StoryDocument
  plan?: ProductionPlan
  promptsByPart?: Record<string, string>
  promptApprovedByPart?: Record<string, boolean>
  importedAssetIdsByPart?: Record<string, string>
  qcChecks?: Record<string, boolean>
  audioReviewed?: boolean
  assemblyReviewed?: boolean
  finalExportAssetId?: string
  finalDurationSeconds?: number
  finalAspectRatio?: string
  finalResolution?: string
  finalNoBgmConfirmed?: boolean
}

export const WORKFLOW_STAGES: WorkflowStage[] = [
  'story', 'storyboard', 'prompts', 'clip_generation',
  'continuity', 'audio', 'assembly', 'final_review',
]
const emptyStage = (): StageRecord => ({ status: 'blocked', evidence: [], note: '' })
export function createAutomationRun(projectId: string, storyId: string, id: string = crypto.randomUUID()): AutomationRun {
  const stages = Object.fromEntries(WORKFLOW_STAGES.map(stage => [stage, emptyStage()])) as Record<WorkflowStage, StageRecord>
  stages.story.status = 'ready'
  return { id, projectId, storyId, status: 'active', stages, attempts: [], updatedAt: new Date().toISOString() }
}

export function evaluateAutomation(run: AutomationRun, context: AutomationContext): AutomationRun {
  const next = structuredClone(run)
  const set = (stage: WorkflowStage, status: StageStatus, evidence: string[] = []) => {
    const previous = next.stages[stage]
    next.stages[stage] = { ...previous, status, evidence, completedAt: status === 'complete' ? (previous.completedAt ?? new Date().toISOString()) : undefined }
  }
  const story = context.story
  const storyOk = Boolean(story && story.id === run.storyId && story.projectId === run.projectId && story.title.trim() && story.script.trim())
  set('story', storyOk ? 'complete' : 'ready', storyOk ? ['Saved story, script, and project link verified'] : [])
  const storyboardOk = Boolean(storyOk && story && story.scenes.length > 0 && story.scenes.every(scene => scene.title.trim() && scene.action.trim()))
  set('storyboard', storyboardOk ? 'complete' : (storyOk ? 'ready' : 'blocked'), storyboardOk ? [`${story!.scenes.length} storyboard scenes checked`] : [])
  const plan = context.plan
  const planOk = Boolean(plan && plan.projectId === run.projectId && plan.clips.length > 0 && plan.clips.every(clip => Boolean(context.promptsByPart?.[clip.partId]?.trim()) && context.promptApprovedByPart?.[clip.partId] === true))
  set('prompts', planOk ? 'complete' : (storyboardOk ? 'ready' : 'blocked'), planOk ? ['A non-empty prompt is recorded for every production part'] : [])
  const clipsOk = Boolean(planOk && plan && plan.clips.every(clip => Boolean(clip.sourceFileName.trim()) && Boolean(context.importedAssetIdsByPart?.[clip.partId])))
  set('clip_generation', clipsOk ? 'complete' : (planOk ? 'ready' : 'blocked'), clipsOk ? ['An imported output asset is recorded for every production part'] : [])
  const qcOk = QC_ITEMS.every(item => context.qcChecks?.[item.id] === true)
  const continuityOk = clipsOk && qcOk
  set('continuity', clipsOk ? (qcOk ? 'complete' : 'ready') : 'blocked', continuityOk ? ['All continuity and quality checklist items passed'] : [])
  const audioOk = Boolean(continuityOk && context.audioReviewed && context.finalNoBgmConfirmed)
  set('audio', continuityOk ? (audioOk ? 'complete' : 'ready') : 'blocked', audioOk ? ['Audio reviewed; no-background-music rule confirmed'] : [])
  const assemblyOk = Boolean(audioOk && context.assemblyReviewed)
  set('assembly', assemblyOk ? 'complete' : (audioOk ? 'ready' : 'blocked'), assemblyOk ? ['Assembly review recorded'] : [])
  const duration = context.finalDurationSeconds ?? 0
  const exportOk = Boolean(
    assemblyOk && context.finalExportAssetId &&
    duration >= PROJECT_RULES.minimumDurationSeconds &&
    duration <= PROJECT_RULES.maximumDurationSeconds &&
    context.finalAspectRatio === PROJECT_RULES.aspectRatio &&
    context.finalResolution === `${PROJECT_RULES.targetWidth}x${PROJECT_RULES.targetHeight}`
  )
  set('final_review', exportOk ? 'complete' : (assemblyOk ? 'ready' : 'blocked'), exportOk ? ['Final export asset, duration, aspect ratio, and resolution verified'] : [])
  next.finalExportAssetId = exportOk ? context.finalExportAssetId : undefined
  next.status = exportOk ? 'complete' : (WORKFLOW_STAGES.some(stage => next.stages[stage].status === 'ready') ? 'active' : 'blocked')
  next.updatedAt = new Date().toISOString()
  return next
}

export function canSubmitGenerationAttempt(attempt: GenerationAttempt, adapterVerified: boolean): { allowed: boolean; reason?: string } {
  if (attempt.accessMode === 'UNAVAILABLE') return { allowed: false, reason: 'यह tool workflow उपलब्ध नहीं है।' }
  if (attempt.accessMode === 'OFFICIAL_API' && !adapterVerified) return { allowed: false, reason: 'Official API adapter verified नहीं है।' }
  if (attempt.accessMode === 'OFFICIAL_API' && !attempt.costApproved) return { allowed: false, reason: 'API generation से पहले cost approval आवश्यक है।' }
  if (attempt.accessMode !== 'OFFICIAL_API' && attempt.status === 'submitted') return { allowed: false, reason: 'Manual/file handoff को Studio से submitted नहीं दिखाया जा सकता।' }
  return { allowed: true }
}

export function getNextAutomationAction(run: AutomationRun): { stage: WorkflowStage; status: StageStatus } | null {
  const stage = WORKFLOW_STAGES.find(item => run.stages[item].status === 'ready' || run.stages[item].status === 'in_progress')
  return stage ? { stage, status: run.stages[stage].status } : null
}
