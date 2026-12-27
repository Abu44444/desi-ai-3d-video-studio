import type { StoryDocument } from './storyboard'

/** Restore the last edited story when the saved selection is missing or stale. */
export function findStoryToRestore(stories: StoryDocument[], preferredId: string | null): StoryDocument | null {
  if (preferredId) {
    const preferred = stories.find(story => story.id === preferredId)
    if (preferred) return preferred
  }
  return [...stories].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))[0] ?? null
}
