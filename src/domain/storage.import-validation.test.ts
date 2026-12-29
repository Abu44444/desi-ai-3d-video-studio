import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { createZip } from './zipPackage'
import { createAutomationRun } from './automation'
import { createProductionPlan } from './videoProduction'
import type { ProductionPart } from './projectRules'
import {
  importBackup, importProductionPackage, listAssets, listProjects, listStories, listAutomationRuns, deleteProject, saveAsset, saveProject,
  type StudioProject,
} from './storage'

const stamp = '2026-12-26T10:00:00.000Z'
function makeProject(id = 'project-' + crypto.randomUUID()): StudioProject {
  const parts: ProductionPart[] = Array.from({ length: 6 }, (_, index) => ({
    id: id + '-part-' + (index + 1), sequenceNumber: index + 1, durationSeconds: 8,
  }))
  return { id, title: 'Test Project', episode: 'Episode 1', status: 'planning', notes: '', parts, updatedAt: stamp }
}
function makeBackup() {
  const project = makeProject()
  const story = {
    id: 'story-' + crypto.randomUUID(), projectId: project.id, title: 'Test Story',
    logline: '', hook: '', synopsis: '', script: '', punchline: '', aspectRatio: '9:16' as const,
    parts: project.parts, scenes: [{
      id: 'scene-1', sceneNumber: 1, title: 'Scene', location: 'Street', action: 'Walks',
      dialogue: '', sfx: '', camera: '', startFrame: '', endFrame: '', continuityNotes: '',
    }], updatedAt: stamp,
  }
  const plan = createProductionPlan(project.id, project.parts)
  return {
    format: 'desi-ai-studio-backup', version: 4, exportedAt: stamp,
    projects: [project], stories: [story],
    prompts: [{ id: 'prompt-1', title: 'Video prompt', category: 'video', body: 'Make a clip', negative: '', tags: ['test'], updatedAt: stamp }],
    qc: [{ id: project.id, projectId: project.id, checks: { character: true }, updatedAt: stamp }],
    productionPlans: [plan],
    assets: [{ id: 'asset-1', name: 'clip.mp4', type: 'video/mp4', updatedAt: stamp, projectId: project.id, blobData: [1, 2, 3] }],
  }
}
function asJsonFile(value: unknown): File {
  const json = JSON.stringify(value)
  return { size: new TextEncoder().encode(json).length, text: async () => json } as File
}
function asFile(blob: Blob): File { return blob as File }

describe('backup import schema validation', () => {
  it('rejects malformed project parts before writing any record', async () => {
    const data = makeBackup()
    data.projects[0].parts[0] = { id: '', sequenceNumber: 1, durationSeconds: 8 }
    await expect(importBackup(asJsonFile(data))).rejects.toThrow()
    expect((await listProjects()).some(project => project.id === data.projects[0].id)).toBe(false)
  })

  it('rejects malformed nested storyboard fields', async () => {
    const data = makeBackup()
    ;(data.stories[0].scenes[0] as unknown as { action: unknown }).action = 42
    await expect(importBackup(asJsonFile(data))).rejects.toThrow()
  })

  it('rejects malformed story version history before writing records', async () => {
    const data = makeBackup()
    ;(data.stories[0] as unknown as { versionHistory: unknown }).versionHistory = {
      versions: [{ id: 'bad-version', label: 'Bad', createdAt: stamp, value: { id: 'wrong-story' } }],
      currentIndex: 0,
    }
    await expect(importBackup(asJsonFile(data))).rejects.toThrow()
    expect((await listStories()).some(item => item.id === data.stories[0].id)).toBe(false)
  })

  it('rejects unknown prompt categories and malformed QC values', async () => {
    const promptData = makeBackup()
    ;(promptData.prompts[0] as unknown as { category: string }).category = 'untrusted-category'
    await expect(importBackup(asJsonFile(promptData))).rejects.toThrow()

    const qcData = makeBackup()
    ;(qcData.qc[0].checks as Record<string, unknown>).character = 'yes'
    await expect(importBackup(asJsonFile(qcData))).rejects.toThrow()
  })

  it('rejects malformed production clips and asset byte arrays', async () => {
    const planData = makeBackup()
    ;(planData.productionPlans[0].clips[0] as unknown as { toolName: unknown }).toolName = 7
    await expect(importBackup(asJsonFile(planData))).rejects.toThrow()

    const assetData = makeBackup()
    ;(assetData.assets[0].blobData as number[])[1] = 999
    await expect(importBackup(asJsonFile(assetData))).rejects.toThrow()
  })

  it('rejects duplicate clip-to-part mappings and duplicate project plans', async () => {
    const duplicateClip = makeBackup()
    const clips = duplicateClip.productionPlans[0].clips
    clips[1] = { ...clips[1], partId: clips[0].partId, sequenceNumber: clips[0].sequenceNumber }
    await expect(importBackup(asJsonFile(duplicateClip))).rejects.toThrow()

    const duplicatePlan = makeBackup()
    duplicatePlan.productionPlans.push({ ...duplicatePlan.productionPlans[0], id: 'another-plan-id' })
    await expect(importBackup(asJsonFile(duplicatePlan))).rejects.toThrow()
  })

  it('rejects orphaned project links and duplicate IDs', async () => {
    const orphan = makeBackup()
    orphan.stories[0].projectId = 'missing-project'
    await expect(importBackup(asJsonFile(orphan))).rejects.toThrow()

    const duplicate = makeBackup()
    duplicate.projects.push({ ...duplicate.projects[0] })
    await expect(importBackup(asJsonFile(duplicate))).rejects.toThrow()
  })

  it('accepts a complete valid backup and persists its linked records', async () => {
    const data = makeBackup()
    await importBackup(asJsonFile(data))
    expect((await listProjects()).some(project => project.id === data.projects[0].id)).toBe(true)
  })
})


describe('automation run backup persistence', () => {
  it('exports and restores a linked automation run in backup v5', async () => {
    const data = makeBackup()
    const run = createAutomationRun(data.projects[0].id, data.stories[0].id, 'run-id')
    run.promptApprovals = { [data.productionPlans[0].clips[0].partId]: true }
    data.version = 5
    ;(data as typeof data & { automationRuns: ReturnType<typeof createAutomationRun>[] }).automationRuns = [run]
    await importBackup(asJsonFile(data))
    const restored = (await listAutomationRuns()).find(item => item.id === run.id)
    expect(restored?.storyId).toBe(data.stories[0].id)
    expect(restored?.promptApprovals).toEqual(run.promptApprovals)
    await deleteProject(data.projects[0].id)
    expect((await listAutomationRuns()).some(item => item.id === run.id)).toBe(false)
  })

  it('rejects malformed per-part prompt review confirmations', async () => {
    const data = makeBackup()
    data.version = 5
    const run = createAutomationRun(data.projects[0].id, data.stories[0].id, 'bad-prompt-review-run')
    ;(run as unknown as { promptApprovals: Record<string, unknown> }).promptApprovals = { 'part-1': 'yes' }
    ;(data as typeof data & { automationRuns: ReturnType<typeof createAutomationRun>[] }).automationRuns = [run]
    await expect(importBackup(asJsonFile(data))).rejects.toThrow()
  })

  it('rejects automation runs linked to a missing story', async () => {
    const data = makeBackup()
    data.version = 5
    const run = createAutomationRun(data.projects[0].id, data.stories[0].id, 'orphan-run')
    run.storyId = 'missing-story'
    ;(data as typeof data & { automationRuns: ReturnType<typeof createAutomationRun>[] }).automationRuns = [run]
    await expect(importBackup(asJsonFile(data))).rejects.toThrow()
  })
})

describe('production package import validation', () => {
  it('rejects a manifest with an incomplete project schema', async () => {
    const zip = await createZip([
      { path: 'manifest.json', data: JSON.stringify({
        format: 'desi-ai-production-package', version: 2,
        project: { id: 'bad-project' }, stories: [], assets: [],
      }) },
      { path: 'README.txt', data: 'test' },
    ])
    await expect(importProductionPackage(asFile(zip))).rejects.toThrow()
  })

  it('does not overwrite an existing global CH-001 reference image', async () => {
    const project = makeProject()
    await saveProject(project)
    await saveAsset({
      id: 'CH-001-sheet', name: 'approved-local.png', type: 'image/png',
      blob: new Blob(['approved']), updatedAt: stamp,
    })
    const mediaPath = 'media/CH-001-sheet-approved.png'
    const zip = await createZip([
      { path: 'manifest.json', data: JSON.stringify({
        format: 'desi-ai-production-package', version: 2, project, stories: [],
        assets: [{ id: 'CH-001-sheet', name: 'approved.png', type: 'image/png', updatedAt: stamp, path: mediaPath }],
      }) },
      { path: 'README.txt', data: 'test' },
      { path: mediaPath, data: new Blob(['replacement']) },
    ])
    await importProductionPackage(asFile(zip))
    expect((await listAssets()).find(asset => asset.id === 'CH-001-sheet')?.name).toBe('approved-local.png')
  })
})

describe('generic IndexedDB transaction completion', () => {
  it('rejects a save when its transaction aborts after the request succeeds', async () => {
    const originalPut = IDBObjectStore.prototype.put
    const abortingPut = function (this: IDBObjectStore, value: any, key?: IDBValidKey) {
      const request = key === undefined
        ? originalPut.call(this, value)
        : originalPut.call(this, value, key)
      request.addEventListener('success', () => {
        try { this.transaction.abort() } catch { /* transaction already finished */ }
      }, { once: true })
      return request
    }
    IDBObjectStore.prototype.put = abortingPut as typeof IDBObjectStore.prototype.put
    try {
      const project = makeProject('aborted-save-' + crypto.randomUUID())
      await expect(saveProject(project)).rejects.toThrow()
      expect((await listProjects()).some(item => item.id === project.id)).toBe(false)
    } finally {
      IDBObjectStore.prototype.put = originalPut
    }
  })
})
