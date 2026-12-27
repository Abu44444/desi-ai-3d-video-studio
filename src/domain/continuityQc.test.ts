import { describe, expect, it } from 'vitest'
import { QC_ITEMS, qcProgress } from './continuityQc'

describe('continuity and animation quality checklist', () => {
  it('has unique checklist identifiers', () => {
    const ids = QC_ITEMS.map(item => item.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('includes identity, acting, anatomy, motion, temporal stability and rendering checks', () => {
    const ids = QC_ITEMS.map(item => item.id)
    for (const required of ['character', 'acting', 'anatomy', 'motion', 'temporal', 'render', 'lighting', 'composition']) {
      expect(ids).toContain(required)
    }
  })

  it('reports checklist completion rather than assuming missing evidence passed', () => {
    expect(qcProgress({}).complete).toBe(false)
    expect(qcProgress({ character: true }).complete).toBe(false)
  })

  it('reaches 100 percent only when every checklist item is explicitly checked', () => {
    const checks = Object.fromEntries(QC_ITEMS.map(item => [item.id, true]))
    expect(qcProgress(checks)).toEqual({ passed: QC_ITEMS.length, total: QC_ITEMS.length, complete: true, percent: 100 })
  })
})
