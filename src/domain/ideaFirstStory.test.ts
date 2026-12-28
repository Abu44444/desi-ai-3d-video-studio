import { describe, expect, it } from 'vitest'
import { buildCharacterSheetPrompt, createIdeaStoryDraft, nextCharacterId } from './ideaFirstStory'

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
    expect(draft.characters[1].id).toBe('CH-002')
  })
  it('allocates the next unused sequential CH character ID', () => {
    expect(nextCharacterId([{ id: 'CH-001' }, { id: 'CH-004' }])).toBe('CH-005')
    expect(nextCharacterId([{ id: 'CH-001' }, { id: 'SUP-001' }])).toBe('CH-002')
  })
  it('builds a four-view horizontal character sheet prompt on a light-grey background', () => {
    const prompt = buildCharacterSheetPrompt({ name: 'पड़ोसी', role: 'सहायक किरदार', appearance: 'नीली कमीज़', voice: 'शांत आवाज़' })
    expect(prompt).toContain('single horizontal 4-panel')
    expect(prompt).toContain('uniform light-grey background')
    expect(prompt).toContain('FRONT')
    expect(prompt).toContain('BACK')
    expect(prompt).toContain('SIDE')
    expect(prompt).toContain('FACE CLOSE-UP')
    expect(prompt).toContain('पड़ोसी')
  })
  it('rejects an empty or too-short idea', () => {
    expect(() => createIdeaStoryDraft('')).toThrow()
    expect(() => createIdeaStoryDraft('छोटा')).toThrow()
  })
  it('keeps the generated scene count within the storyboard limit', () => {
    expect(createIdeaStoryDraft('एक नया मज़ेदार मोहल्ला किस्सा').scenes.length).toBeLessThanOrEqual(30)
  })
})
