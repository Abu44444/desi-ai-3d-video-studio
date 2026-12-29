import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { findStoryToRestore } from './storyEditor'
import {
  deleteProject, exportBackup, importBackup, listProjects, listStories,
  saveProject, saveStory, type StudioProject,
} from './storage'
import type { StoryDocument } from './storyboard'
import { appendVersion, createVersionHistory } from './storyHistory'

const stamp = '2026-12-28T10:00:00.000Z'

function project(id: string, title = id): StudioProject {
  return {
    id, title, episode: 'Episode 1', status: 'planning', notes: '',
    parts: Array.from({ length: 6 }, (_, index) => ({
      id: id + '-part-' + (index + 1), sequenceNumber: index + 1, durationSeconds: 8,
    })),
    updatedAt: stamp,
  }
}

function story(id: string, projectId: string, updatedAt = stamp): StoryDocument {
  return {
    id, projectId, title: id, logline: '', hook: '', synopsis: '', script: '', punchline: '',
    aspectRatio: '9:16', parts: project(projectId).parts,
    scenes: [{
      id: id + '-scene-1', sceneNumber: 1, title: 'Opening', location: 'Mohalla',
      action: 'The character enters.', dialogue: '', sfx: '', camera: '',
      startFrame: '', endFrame: '', continuityNotes: '',
    }],
    updatedAt,
  }
}

function asFile(blob: Blob): File {
  return {
    size: blob.size,
    text: () => blob.text(),
  } as File
}

describe('Stage 2 project and story persistence', () => {
  beforeEach(async () => {
    // Isolate this suite in the in-memory fake IndexedDB only.
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.deleteDatabase('desi-ai-3d-video-studio')
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
      request.onblocked = () => reject(new Error('Test database remained open'))
    })
  })

  it('keeps multiple projects separate and restores the correct linked stories', async () => {
    const first = project('stage2-project-a', 'Project A')
    const second = project('stage2-project-b', 'Project B')
    const firstStory = story('stage2-story-a', first.id)
    const secondStory = story('stage2-story-b', second.id)

    await saveProject(first)
    await saveProject(second)
    await saveStory(firstStory)
    await saveStory(secondStory)

    const [projects, stories] = await Promise.all([listProjects(), listStories()])
    expect(projects.map(item => item.id).sort()).toEqual([first.id, second.id])
    expect(stories.find(item => item.id === firstStory.id)?.projectId).toBe(first.id)
    expect(stories.find(item => item.id === secondStory.id)?.projectId).toBe(second.id)
    expect(stories.filter(item => item.projectId === first.id).map(item => item.id)).toEqual([firstStory.id])
    expect(stories.filter(item => item.projectId === second.id).map(item => item.id)).toEqual([secondStory.id])
  })

  it('updates an existing project and story without creating duplicate records', async () => {
    const initialProject = project('stage2-edit-project', 'Original title')
    const initialStory = story('stage2-edit-story', initialProject.id)
    await saveProject(initialProject)
    await saveStory(initialStory)

    await saveProject({ ...initialProject, title: 'Updated title', updatedAt: '2026-12-28T11:00:00.000Z' })
    await saveStory({ ...initialStory, title: 'Updated story', script: 'Revised script', updatedAt: '2026-12-28T11:05:00.000Z' })

    const [projects, stories] = await Promise.all([listProjects(), listStories()])
    expect(projects.filter(item => item.id === initialProject.id)).toHaveLength(1)
    expect(projects.find(item => item.id === initialProject.id)?.title).toBe('Updated title')
    expect(stories.filter(item => item.id === initialStory.id)).toHaveLength(1)
    expect(stories.find(item => item.id === initialStory.id)?.script).toBe('Revised script')
  })

  it('restores the selected story, falling back to the most recently edited story', () => {
    const older = story('stage2-older', 'stage2-project', '2026-12-27T10:00:00.000Z')
    const newer = story('stage2-newer', 'stage2-project', '2026-12-28T10:00:00.000Z')
    expect(findStoryToRestore([older, newer], older.id)?.id).toBe(older.id)
    expect(findStoryToRestore([older, newer], null)?.id).toBe(newer.id)
    expect(findStoryToRestore([older, newer], 'stale-id')?.id).toBe(newer.id)
    expect(findStoryToRestore([], null)).toBeNull()
  })

  it('exports and restores projects and stories from a JSON backup', async () => {
    const savedProject = project('stage2-backup-project', 'Backup project')
    const savedStory = story('stage2-backup-story', savedProject.id)
    await saveProject(savedProject)
    await saveStory(savedStory)

    const backup = await exportBackup()
    const parsed = JSON.parse(await backup.text()) as { format: string; version: number }
    expect(parsed.format).toBe('desi-ai-studio-backup')
    expect(parsed.version).toBe(5)

    await deleteProject(savedProject.id)
    expect((await listProjects()).some(item => item.id === savedProject.id)).toBe(false)
    expect((await listStories()).some(item => item.id === savedStory.id)).toBe(false)

    await importBackup(asFile(backup))
    expect((await listProjects()).find(item => item.id === savedProject.id)?.title).toBe(savedProject.title)
    expect((await listStories()).find(item => item.id === savedStory.id)?.projectId).toBe(savedProject.id)
  })

  it('preserves story version history through JSON backup and restore', async () => {
    const savedProject = project('stage2-history-project')
    const initial = story('stage2-history-story', savedProject.id)
    const firstContent = { ...initial }
    const firstHistory = createVersionHistory(firstContent, { createId: () => 'history-v1', now: () => stamp, label: 'पहला वर्जन' })
    const revised = { ...initial, script: 'Updated script', updatedAt: '2026-12-28T11:00:00.000Z' }
    const history = appendVersion(firstHistory, revised, { createId: () => 'history-v2', now: () => revised.updatedAt, label: 'दूसरा वर्जन' })

    await saveProject(savedProject)
    await saveStory({ ...revised, versionHistory: history })
    const backup = await exportBackup()
    await deleteProject(savedProject.id)
    await importBackup(asFile(backup))

    const restored = (await listStories()).find(item => item.id === initial.id)
    expect(restored?.versionHistory?.versions).toHaveLength(2)
    expect(restored?.versionHistory?.currentIndex).toBe(1)
    expect(restored?.versionHistory?.versions[0].value.script).toBe('')
    expect(restored?.versionHistory?.versions[1].value.script).toBe('Updated script')
  })

  it('deletes only the selected project and its linked stories', async () => {
    const first = project('stage2-delete-a')
    const second = project('stage2-delete-b')
    await saveProject(first)
    await saveProject(second)
    await saveStory(story('stage2-delete-story-a', first.id))
    await saveStory(story('stage2-delete-story-b', second.id))

    await deleteProject(first.id)

    expect((await listProjects()).map(item => item.id)).toEqual([second.id])
    expect((await listStories()).map(item => item.id)).toEqual(['stage2-delete-story-b'])
  })
})
