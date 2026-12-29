import { describe, expect, it } from 'vitest'
import { validateAiGenerationRequest } from './aiGenerationContract'

describe('provider-neutral AI generation contract', () => {
  it('accepts a valid scene request without credentials', () => {
    expect(validateAiGenerationRequest({
      task: 'scene', provider: 'google', model: 'example-model',
      instruction: 'Rewrite the dialogue in urban Kanpuriya Hindi.',
      projectId: 'project-1', storyId: 'story-1', sceneId: 'scene-2',
      maxOutputTokens: 1200,
    })).toEqual([])
  })

  it('rejects missing instructions, unsupported providers and invalid token limits', () => {
    expect(validateAiGenerationRequest({
      task: 'scene', provider: 'unknown', instruction: ' ',
      maxOutputTokens: 99999,
    })).toEqual(expect.arrayContaining([
      'Unsupported AI provider.',
      'Instruction is required.',
      'maxOutputTokens must be an integer between 1 and 8192.',
      'Scene tasks require a sceneId.',
    ]))
  })

  it('rejects credentials passed from the browser', () => {
    expect(validateAiGenerationRequest({
      task: 'story', provider: 'custom', instruction: 'Create a story',
      apiKey: 'must-not-be-sent',
    })).toContain('Credentials are not accepted in browser requests.')
  })

  it('enforces bounded prompt and identifier lengths', () => {
    expect(validateAiGenerationRequest({
      task: 'story', provider: 'openai', instruction: 'x'.repeat(12001),
      projectId: 'p'.repeat(129),
    })).toEqual(expect.arrayContaining([
      'Instruction exceeds the 12,000 character limit.',
      'projectId must be a non-empty string up to 128 characters.',
    ]))
  })
})
