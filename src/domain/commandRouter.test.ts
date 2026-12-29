import { describe, expect, it } from 'vitest'
import { parseStudioCommand } from './commandRouter'

describe('conversational studio command router', () => {
  it('opens a section from a Hindi request', () => {
    expect(parseStudioCommand('कहानी खोलो')).toEqual({ type: 'navigate', section: 'stories' })
  })

  it('recognizes English navigation requests', () => {
    expect(parseStudioCommand('open video')).toEqual({ type: 'navigate', section: 'production' })
  })

  it('recognizes a project pipeline audit request', () => {
    expect(parseStudioCommand('इस प्रोजेक्ट की जाँच करो')).toEqual({ type: 'audit_pipeline' })
  })

  it('does not treat unrelated audit requests as project audits', () => {
    expect(parseStudioCommand('audit my finances')).toEqual({ type: 'unknown' })
  })

  it('does not match English substrings inside unrelated words', () => {
    expect(parseStudioCommand('testing the project name')).toEqual({ type: 'unknown' })
    expect(parseStudioCommand('please checkmate this story')).toEqual({ type: 'unknown' })
  })

  it('does not execute negated requests', () => {
    expect(parseStudioCommand('प्रोजेक्ट मत खोलो')).toEqual({ type: 'unknown' })
    expect(parseStudioCommand("don't open video")).toEqual({ type: 'unknown' })
    expect(parseStudioCommand('इस प्रोजेक्ट की जाँच मत करो')).toEqual({ type: 'unknown' })
  })

  it('rejects ambiguous multi-section navigation', () => {
    expect(parseStudioCommand('open project and story')).toEqual({ type: 'unknown' })
  })

  it('provides help for a help request', () => {
    expect(parseStudioCommand('मदद')).toEqual({ type: 'help' })
  })

  it('rejects unsupported or empty commands safely', () => {
    expect(parseStudioCommand('')).toEqual({ type: 'unknown' })
    expect(parseStudioCommand('सब कुछ अपने आप कर दो')).toEqual({ type: 'unknown' })
    expect(parseStudioCommand('project')).toEqual({ type: 'unknown' })
  })
})
