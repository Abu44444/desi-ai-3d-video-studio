import type { ProductionPart } from './projectRules'
import { validateProductionParts } from './projectRules'

export type ClipStatus = 'planned' | 'generated' | 'review' | 'approved'
export type ProductionClip = {
  id: string
  partId: string
  sequenceNumber: number
  durationSeconds: number
  status: ClipStatus
  toolName: string
  sourceFileName: string
  startFrameRef: string
  endFrameRef: string
  notes: string
}
export type ProductionPlan = {
  id: string
  projectId: string
  aspectRatio: '9:16'
  resolution: '1080x1920'
  clips: ProductionClip[]
  updatedAt: string
}
export function createProductionPlan(projectId: string, parts: ProductionPart[], existing?: ProductionPlan): ProductionPlan {
  const clips = parts.map((part, index) => {
    const old = existing?.clips.find(clip => clip.partId === part.id)
    return old ? { ...old, sequenceNumber: index + 1, durationSeconds: part.durationSeconds } : {
      id: crypto.randomUUID(), partId: part.id, sequenceNumber: index + 1,
      durationSeconds: part.durationSeconds, status: 'planned' as const,
      toolName: '', sourceFileName: '', startFrameRef: '', endFrameRef: '', notes: '',
    }
  })
  return { id: existing?.id ?? crypto.randomUUID(), projectId, aspectRatio: '9:16', resolution: '1080x1920', clips, updatedAt: new Date().toISOString() }
}
export function validateProductionPlan(plan: ProductionPlan, projectParts: ProductionPart[]) {
  const errors = [...validateProductionParts(projectParts).errors]
  if (!plan.projectId) errors.push('Production plan को प्रोजेक्ट से जोड़ें।')
  if (plan.aspectRatio !== '9:16' || plan.resolution !== '1080x1920') errors.push('MVP आउटपुट 9:16 · 1080×1920 होना चाहिए।')
  if (plan.clips.length !== projectParts.length) errors.push('हर project part के लिए एक production clip होना चाहिए।')
  const ids = new Set<string>()
  for (const clip of plan.clips) {
    if (!clip.id || ids.has(clip.id)) errors.push('Clip ID खाली या duplicate है।')
    ids.add(clip.id)
    const part = projectParts.find(item => item.id === clip.partId)
    if (!part) errors.push('एक clip ऐसे part से जुड़ी है जो प्रोजेक्ट में मौजूद नहीं है।')
    else if (clip.durationSeconds !== part.durationSeconds) errors.push('Clip की अवधि उसके project part से मेल नहीं खाती।')
    if (!['planned','generated','review','approved'].includes(clip.status)) errors.push('Clip status अमान्य है।')
    if (clip.status === 'approved' && !clip.sourceFileName.trim()) errors.push('Approved clip के लिए source video file का नाम दर्ज करें।')
  }
  return { valid: errors.length === 0, errors, totalDurationSeconds: plan.clips.reduce((sum, clip) => sum + clip.durationSeconds, 0) }
}
