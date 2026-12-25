import { describe, expect, it } from 'vitest'
import { validateStory, type StoryDocument } from './storyboard'

const validStory: StoryDocument = {
  id: 'story-1', projectId: 'project-1', title: 'चाचा की तिकड़म', logline: 'एक लाइन का विचार',
  hook: 'पहले तीन सेकंड का हुक', synopsis: 'कहानी का सार', script: 'संवाद और एक्शन',
  punchline: 'आखिरी पंच', aspectRatio: '9:16', parts: [],
  scenes: [{ id: 'scene-1', sceneNumber: 1, title: 'एंट्री', location: 'मोहल्ला',
    action: 'चाचा आते हैं', dialogue: 'अरे भई!', sfx: 'कदमों की आवाज़', camera: 'मीडियम शॉट',
    startFrame: 'दरवाज़े पर', endFrame: 'गली में', continuityNotes: 'कपड़े और दिशा समान' }],
  updatedAt: '2026-12-26T00:00:00.000Z',
}

describe('story and storyboard validation', () => {
  it('accepts a story linked to a project with unique scene numbers', () => {
    expect(validateStory(validStory).valid).toBe(true)
  })

  it('requires a project and a story title', () => {
    const result = validateStory({ ...validStory, projectId: '', title: '  ' })
    expect(result.valid).toBe(false)
    expect(result.errors).toHaveLength(2)
  })

  it('rejects duplicate scene numbers', () => {
    const result = validateStory({ ...validStory, scenes: [...validStory.scenes, { ...validStory.scenes[0], id: 'scene-2' }] })
    expect(result.errors).toContain('दृश्य क्रमांक दोहराए नहीं जा सकते।')
  })

  it('rejects more than thirty scenes', () => {
    const scenes = Array.from({ length: 31 }, (_, index) => ({ ...validStory.scenes[0], id: `scene-${index}`, sceneNumber: index + 1 }))
    expect(validateStory({ ...validStory, scenes }).valid).toBe(false)
  })
})
