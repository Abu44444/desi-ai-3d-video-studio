import { describe, expect, it } from 'vitest'
import {
  appendVersion,
  canRedo,
  canUndo,
  createVersionHistory,
  currentVersion,
  redoVersion,
  undoVersion,
} from './storyHistory'

const options = { createId: (() => { let id = 0; return () => 'v' + ++id })(), now: () => '2026-12-29T00:00:00.000Z' }

describe('story version history primitives', () => {
  it('creates an initial version and exposes it as current', () => {
    const history = createVersionHistory({ script: 'पहला ड्राफ्ट' }, options)
    expect(currentVersion(history)?.value.script).toBe('पहला ड्राफ्ट')
    expect(canUndo(history)).toBe(false)
    expect(canRedo(history)).toBe(false)
  })

  it('appends a version and supports undo and redo', () => {
    const first = createVersionHistory({ script: 'पहला' }, options)
    const second = appendVersion(first, { script: 'दूसरा' }, options)
    expect(currentVersion(second)?.value.script).toBe('दूसरा')
    expect(canUndo(second)).toBe(true)
    const undone = undoVersion(second)
    expect(currentVersion(undone)?.value.script).toBe('पहला')
    expect(canRedo(undone)).toBe(true)
    expect(currentVersion(redoVersion(undone))?.value.script).toBe('दूसरा')
  })

  it('does not add duplicate consecutive snapshots', () => {
    const first = createVersionHistory({ script: 'same' }, options)
    const second = appendVersion(first, { script: 'same' }, options)
    expect(second.versions).toHaveLength(1)
    expect(second.currentIndex).toBe(0)
  })

  it('drops the redo branch when a new edit is saved after undo', () => {
    const first = createVersionHistory('A', options)
    const second = appendVersion(first, 'B', options)
    const undone = undoVersion(second)
    const branched = appendVersion(undone, 'C', options)
    expect(branched.versions.map(version => version.value)).toEqual(['A', 'C'])
    expect(canRedo(branched)).toBe(false)
  })

  it('keeps only the configured number of recent versions', () => {
    let history = createVersionHistory(0, options)
    for (let value = 1; value <= 5; value += 1) {
      history = appendVersion(history, value, { ...options, limit: 3 })
    }
    expect(history.versions.map(version => version.value)).toEqual([3, 4, 5])
    expect(history.currentIndex).toBe(2)
  })

  it('does not move past either end of the history', () => {
    const history = createVersionHistory('only', options)
    expect(undoVersion(history)).toBe(history)
    expect(redoVersion(history)).toBe(history)
  })

  it('returns null for an invalid current index rather than a wrong snapshot', () => {
    expect(currentVersion({ versions: [], currentIndex: 0 })).toBeNull()
  })
  it('supports equality rules that ignore metadata-only timestamp changes', () => {
    const first = createVersionHistory({ script: 'same', updatedAt: '2026-12-28T10:00:00.000Z' }, options)
    const second = appendVersion(first, { script: 'same', updatedAt: '2026-12-29T10:00:00.000Z' }, {
      ...options,
      equals: (left, right) => left.script === right.script,
    })
    expect(second.versions).toHaveLength(1)
  })

})
