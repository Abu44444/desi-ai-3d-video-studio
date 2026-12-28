import { describe, expect, it } from 'vitest'
import { findStoryToRestore } from './storyEditor'
import type { StoryDocument } from './storyboard'

const story = (id: string, updatedAt: string): StoryDocument => ({
  id, projectId: 'project-1', title: id, logline: '', hook: '', synopsis: '', script: '', punchline: '',
  aspectRatio: '9:16', parts: [], scenes: [], updatedAt,
})

describe('story editor restoration', () => {
  const older = story('older', '2026-12-26T10:00:00.000Z')
  const latest = story('latest', '2026-12-27T10:00:00.000Z')
  it('restores the previously selected story when it still exists', () => { expect(findStoryToRestore([older, latest], 'older')?.id).toBe('older') })
  it('restores the most recently updated story when no selection was saved', () => { expect(findStoryToRestore([older, latest], null)?.id).toBe('latest') })
  it('falls back to the latest story when the saved selection is stale', () => { expect(findStoryToRestore([older, latest], 'deleted-story')?.id).toBe('latest') })
  it('returns null when no stories exist', () => { expect(findStoryToRestore([], null)).toBeNull() })
})
