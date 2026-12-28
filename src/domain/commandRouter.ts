export type StudioSection = 'overview' | 'projects' | 'stories' | 'prompts' | 'production' | 'characters' | 'workflow' | 'automation' | 'settings'

export type StudioCommand =
  | { type: 'navigate'; section: StudioSection }
  | { type: 'audit_pipeline' }
  | { type: 'help' }
  | { type: 'unknown' }

const sectionTerms: Array<{ section: StudioSection; terms: string[] }> = [
  { section: 'overview', terms: ['home', 'होम', 'मुख्य पेज', 'dashboard'] },
  { section: 'projects', terms: ['project', 'projects', 'प्रोजेक्ट'] },
  { section: 'stories', terms: ['story', 'stories', 'कहानी', 'स्क्रिप्ट', 'स्टोरी'] },
  { section: 'prompts', terms: ['prompt', 'prompts', 'प्रॉम्प्ट'] },
  { section: 'production', terms: ['video', 'videos', 'वीडियो', 'क्लिप'] },
  { section: 'characters', terms: ['character', 'characters', 'कैरेक्टर', 'गट्टू चाचा'] },
  { section: 'workflow', terms: ['workflow', 'वर्कफ़्लो', 'वर्कफ्लो'] },
  { section: 'automation', terms: ['automation', 'ऑटोमेशन'] },
  { section: 'settings', terms: ['settings', 'सेटिंग', 'बैकअप'] },
]

export function parseStudioCommand(input: string): StudioCommand {
  const text = input.toLocaleLowerCase('hi').trim().replace(/[!?.,:;।]+/g, ' ')
  if (!text) return { type: 'unknown' }

  if (['help', 'मदद', 'क्या कर सकते हो', 'कमांड'].some(term => text.includes(term))) {
    return { type: 'help' }
  }

  const auditTerms = ['audit', 'check', 'test', 'जाँच', 'जांच', 'टेस्ट', 'ऑडिट', 'चेक']
  if (auditTerms.some(term => text.includes(term))) {
    if (['pipeline', 'प्रोजेक्ट', 'कहानी', 'वीडियो', 'production', 'प्रोडक्शन'].some(term => text.includes(term))) {
      return { type: 'audit_pipeline' }
    }
  }

  for (const item of sectionTerms) {
    if (item.terms.some(term => text.includes(term))) return { type: 'navigate', section: item.section }
  }

  return { type: 'unknown' }
}
