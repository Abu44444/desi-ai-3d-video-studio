import { describe, expect, it } from 'vitest'
import { PROJECT_RULES, validateProductionParts } from './projectRules'

describe('locked project rules', () => {
  it('keeps the official video format and limits', () => {
    expect(PROJECT_RULES.aspectRatio).toBe('9:16')
    expect(PROJECT_RULES.maximumParts).toBe(6)
    expect(PROJECT_RULES.maximumPartDurationSeconds).toBe(10)
  })

  it('accepts six parts totalling 48 seconds', () => {
    const parts = Array.from({ length: 6 }, (_, index) => ({
      id: `part-${index + 1}`,
      sequenceNumber: index + 1,
      durationSeconds: 8,
    }))
    expect(validateProductionParts(parts).valid).toBe(true)
  })

  it('rejects a part longer than ten seconds', () => {
    const result = validateProductionParts([
      { id: 'part-1', sequenceNumber: 1, durationSeconds: 11 },
    ])
    expect(result.valid).toBe(false)
    expect(result.errors.some((error) => error.includes('10 सेकंड'))).toBe(true)
  })

  it('rejects more than six parts', () => {
    const parts = Array.from({ length: 7 }, (_, index) => ({
      id: `part-${index + 1}`,
      sequenceNumber: index + 1,
      durationSeconds: 8,
    }))
    expect(validateProductionParts(parts).valid).toBe(false)
  })
})
  it('rejects an empty production timeline', () => { expect(validateProductionParts([]).valid).toBe(false) })
