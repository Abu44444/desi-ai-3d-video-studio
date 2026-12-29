import type { ProductionPart } from './projectRules'
import type { VersionHistory } from './storyHistory'

export type StoryScene = {
  id: string
  sceneNumber: number
  title: string
  location: string
  action: string
  dialogue: string
  sfx: string
  camera: string
  startFrame: string
  endFrame: string
  continuityNotes: string
}

export type StoryContent = {
  id: string
  projectId: string
  title: string
  logline: string
  hook: string
  synopsis: string
  script: string
  punchline: string
  aspectRatio: '9:16'
  parts: ProductionPart[]
  scenes: StoryScene[]
  updatedAt: string
}

export type StoryDocument = StoryContent & {
  /** Optional for backwards compatibility with stories saved before version history. */
  versionHistory?: VersionHistory<StoryContent>
}

export function createScene(sceneNumber: number): StoryScene {
  return {
    id: crypto.randomUUID(), sceneNumber, title: '', location: '', action: '',
    dialogue: '', sfx: '', camera: '', startFrame: '', endFrame: '', continuityNotes: '',
  }
}

export function validateStory(story: Pick<StoryDocument, 'title' | 'projectId' | 'scenes' | 'parts'>) {
  const errors: string[] = []
  if (!story.projectId) errors.push('कहानी को किसी सेव प्रोजेक्ट से जोड़ें।')
  if (!story.title.trim()) errors.push('कहानी का शीर्षक लिखें।')
  if (story.scenes.length > 30) errors.push('MVP में अधिकतम 30 दृश्य रखे जा सकते हैं।')
  const numbers = story.scenes.map(scene => scene.sceneNumber)
  if (new Set(numbers).size !== numbers.length) errors.push('दृश्य क्रमांक दोहराए नहीं जा सकते।')
  if (story.parts.length > 6) errors.push('एक वीडियो में अधिकतम 6 प्रोडक्शन पार्ट रखें।')
  if (story.parts.some(part => part.durationSeconds <= 0 || part.durationSeconds > 10)) errors.push('हर प्रोडक्शन पार्ट 1 से 10 सेकंड के बीच होना चाहिए।')
  return { valid: errors.length === 0, errors }
}
