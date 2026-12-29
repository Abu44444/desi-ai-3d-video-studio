import type { StudioProject } from './storage'
import type { StoryDocument } from './storyboard'
import type { StudioSection } from './commandRouter'

export type AuditTargetResult =
  | { ok: true; project: StudioProject; story: StoryDocument }
  | { ok: false; reason: 'no-project' | 'ambiguous-project' | 'no-story' | 'ambiguous-story' }

export function resolveAuditTarget(input: {
  projects: StudioProject[]
  stories: StoryDocument[]
  activeSection?: StudioSection
  selectedProjectId?: string | null
  storyProjectId?: string | null
  automationProjectId?: string | null
  productionProjectId?: string | null
  activeStoryId?: string | null
  automationStoryId?: string | null
}): AuditTargetResult {
  const sectionProjectId = input.activeSection === 'automation'
    ? input.automationProjectId
    : input.activeSection === 'production'
      ? input.productionProjectId
      : input.activeSection === 'stories'
        ? input.storyProjectId
        : input.selectedProjectId

  const validSectionProject = input.projects.find(project => project.id === sectionProjectId)
  const fallbackIds = [
    input.selectedProjectId,
    input.storyProjectId,
    input.automationProjectId,
    input.productionProjectId,
  ].filter((id): id is string => Boolean(id))
  const validFallbackIds = [...new Set(fallbackIds)].filter(id =>
    input.projects.some(project => project.id === id),
  )

  const project = validSectionProject ?? (
    validFallbackIds.length === 1
      ? input.projects.find(item => item.id === validFallbackIds[0])
      : undefined
  )
  if (!project) {
    return { ok: false, reason: validFallbackIds.length > 1 ? 'ambiguous-project' : 'no-project' }
  }

  const storyIds = [input.activeStoryId, input.automationStoryId]
    .filter((id): id is string => Boolean(id))
  const matchingSelectedStories = [...new Set(storyIds)]
    .map(id => input.stories.find(story => story.id === id && story.projectId === project.id))
    .filter((story): story is StoryDocument => Boolean(story))
  if (matchingSelectedStories.length > 1) return { ok: false, reason: 'ambiguous-story' }
  if (matchingSelectedStories.length === 1) return { ok: true, project, story: matchingSelectedStories[0] }

  const projectStories = input.stories.filter(story => story.projectId === project.id)
  if (projectStories.length === 0) return { ok: false, reason: 'no-story' }
  if (projectStories.length > 1) return { ok: false, reason: 'ambiguous-story' }
  return { ok: true, project, story: projectStories[0] }
}
