import { describe, expect, it } from 'vitest'
import { createIdeaStoryDraft } from './ideaFirstStory'

describe('idea-first local draft builder', () => {
  it('turns a usable idea into editable story, script, scenes and character roster', () => {
    const draft = createIdeaStoryDraft('मोहल्ले में मुफ्त सलाह देने वाले चाचा फीस लेना शुरू करते हैं')
    expect(draft.title).toContain('मोहल्ले')
    expect(draft.logline).toContain('मुफ्त सलाह')
    expect(draft.script).toContain('दृश्य 1')
    expect(draft.scenes).toHaveLength(4)
    expect(draft.characters[0].id).toBe('CH-001')
    expect(draft.characters[0].approved).toBe(true)
    expect(draft.characters[1].approved).toBe(false)
  })
  it('rejects an empty or too-short idea', () => {
    expect(() => createIdeaStoryDraft('')).toThrow()
    expect(() => createIdeaStoryDraft('छोटा')).toThrow()
  })
  it('keeps the generated scene count within the storyboard limit', () => {
    expect(createIdeaStoryDraft('एक नया मज़ेदार मोहल्ला किस्सा').scenes.length).toBeLessThanOrEqual(30)
  })
})
