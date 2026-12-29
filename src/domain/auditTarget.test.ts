import { describe, expect, it } from 'vitest'
import { resolveAuditTarget } from './auditTarget'
import type { StudioProject } from './storage'
import type { StoryDocument } from './storyboard'

const project = (id: string) => ({ id, title: id, episode: '1', notes: '', status: 'planning', parts: [], updatedAt: '2026-01-01' }) as StudioProject
const story = (id: string, projectId: string) => ({ id, projectId, title: id, logline: '', hook: '', synopsis: '', script: 'script', punchline: '', aspectRatio: '9:16', parts: [], scenes: [], updatedAt: '2026-01-01' }) as StoryDocument
const projects = [project('p1'), project('p2')]
const stories = [story('s1', 'p1'), story('s2', 'p1'), story('s3', 'p2')]

describe('resolveAuditTarget', () => {
  it('does not guess when no project context exists', () => {
    expect(resolveAuditTarget({ projects, stories })).toMatchObject({ ok: false, reason: 'no-project' })
  })
  it('does not guess between conflicting project contexts', () => {
    expect(resolveAuditTarget({ projects, stories, selectedProjectId: 'deleted', automationProjectId: 'p1', productionProjectId: 'p2' })).toMatchObject({ ok: false, reason: 'ambiguous-project' })
  })
  it('ignores stale project IDs but does not fall back to the first project', () => {
    expect(resolveAuditTarget({ projects, stories, selectedProjectId: 'deleted' })).toMatchObject({ ok: false, reason: 'no-project' })
  })
  it('uses the project selected in the active section despite stale selections elsewhere', () => {
    const result = resolveAuditTarget({ projects, stories, activeSection: 'projects', selectedProjectId: 'p1', automationProjectId: 'p2', activeStoryId: 's1' })
    expect(result.ok && result.project.id).toBe('p1')
  })
  it('uses an explicitly active story belonging to the chosen project', () => {
    const result = resolveAuditTarget({ projects, stories, selectedProjectId: 'p1', activeStoryId: 's2' })
    expect(result.ok && result.story.id).toBe('s2')
  })
  it('does not guess when a project has multiple stories', () => {
    expect(resolveAuditTarget({ projects, stories, selectedProjectId: 'p1' })).toMatchObject({ ok: false, reason: 'ambiguous-story' })
  })
  it('does not use a story belonging to another project', () => {
    expect(resolveAuditTarget({ projects, stories, selectedProjectId: 'p1', activeStoryId: 's3' })).toMatchObject({ ok: false, reason: 'ambiguous-story' })
  })
  it('uses the only story when exactly one belongs to the selected project', () => {
    const result = resolveAuditTarget({ projects, stories, selectedProjectId: 'p2' })
    expect(result.ok && result.story.id).toBe('s3')
  })
  it('returns no-story when the selected project has no saved story', () => {
    expect(resolveAuditTarget({ projects, stories: [], selectedProjectId: 'p1' })).toMatchObject({ ok: false, reason: 'no-story' })
  })
})
