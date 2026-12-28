import { describe, expect, it } from 'vitest'
import { parseStudioCommand } from './commandRouter'

describe('conversational studio command router', () => {
  it('opens a section from a Hindi request without requiring a form', () => {
    expect(parseStudioCommand('कहानी खोलो')).toEqual({ type: 'navigate', section: 'stories' })
  })

  it('recognizes English navigation requests', () => {
    expect(parseStudioCommand('open video')).toEqual({ type: 'navigate', section: 'production' })
  })

  it('recognizes a project pipeline audit request', () => {
    expect(parseStudioCommand('इस प्रोजेक्ट की जाँच करो')).toEqual({ type: 'audit_pipeline' })
  })

  it('does not treat an unrelated audit request as a project audit', () => {
    expect(parseStudioCommand('audit my finances')).toEqual({ type: 'unknown' })
  })

  it('provides help for a help request', () => {
    expect(parseStudioCommand('मदद')).toEqual({ type: 'help' })
  })

  it('rejects an empty or unsupported command safely', () => {
    expect(parseStudioCommand('')).toEqual({ type: 'unknown' })
    expect(parseStudioCommand('सब कुछ अपने आप कर दो')).toEqual({ type: 'unknown' })
  })
})
