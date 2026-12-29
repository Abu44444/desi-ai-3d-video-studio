export type StudioSection = 'overview' | 'projects' | 'stories' | 'prompts' | 'production' | 'characters' | 'workflow' | 'automation' | 'settings'

export type StudioCommand =
  | { type: 'navigate'; section: StudioSection }
  | { type: 'audit_pipeline' }
  | { type: 'help' }
  | { type: 'unknown' }

const sectionTerms: Array<{ section: StudioSection; terms: string[]; english: string[] }> = [
  { section: 'overview', terms: ['होम', 'मुख्य पेज'], english: ['home', 'dashboard'] },
  { section: 'projects', terms: ['प्रोजेक्ट'], english: ['project', 'projects'] },
  { section: 'stories', terms: ['कहानी', 'स्टोरी', 'स्क्रिप्ट'], english: ['story', 'stories', 'script'] },
  { section: 'prompts', terms: ['प्रॉम्प्ट'], english: ['prompt', 'prompts'] },
  { section: 'production', terms: ['वीडियो', 'क्लिप'], english: ['video', 'videos', 'clip', 'clips'] },
  { section: 'characters', terms: ['कैरेक्टर', 'गट्टू चाचा'], english: ['character', 'characters'] },
  { section: 'workflow', terms: ['वर्कफ़्लो', 'वर्कफ्लो'], english: ['workflow'] },
  { section: 'automation', terms: ['ऑटोमेशन'], english: ['automation'] },
  { section: 'settings', terms: ['सेटिंग', 'बैकअप'], english: ['settings', 'setting', 'backup'] },
]

const hasEnglishTerm = (text: string, term: string) => new RegExp(\`(^|[^a-z0-9])\${term}([^a-z0-9]|$)\`, 'i').test(text)
const hasTerm = (text: string, hindi: string[], english: string[]) =>
  hindi.some(term => text.includes(term)) || english.some(term => hasEnglishTerm(text, term))

export function parseStudioCommand(input: string): StudioCommand {
  const text = input.toLocaleLowerCase('hi').trim().replace(/[!?.,:;।]+/g, ' ').replace(/\\s+/g, ' ')
  if (!text) return { type: 'unknown' }

  // Never execute an affirmative action when the user negates or cancels it.
  if (/(?:^|\\s)(?:मत|नहीं|ना|रुको|रद्द|cancel|don't|dont|do not|never)(?:\\s|$)/i.test(text)) {
    return { type: 'unknown' }
  }

  if (['help', 'मदद', 'क्या कर सकते हो', 'कमांड'].some(term => text === term || text.startsWith(term + ' '))) {
    return { type: 'help' }
  }

  const auditVerb = hasTerm(text, ['जाँच', 'जांच', 'टेस्ट', 'ऑडिट', 'चेक'], ['audit', 'check', 'test'])
  const auditObject = hasTerm(text, ['पाइपलाइन', 'प्रोजेक्ट', 'कहानी', 'वीडियो', 'प्रोडक्शन'], ['pipeline', 'project', 'story', 'video', 'production'])
  if (auditVerb && auditObject) return { type: 'audit_pipeline' }

  // Navigation requires an explicit action verb, not a topic mentioned in a sentence.
  const navigationIntent = hasTerm(text, ['खोल', 'दिखा', 'जाओ', 'ओपन'], ['open', 'show', 'go to', 'navigate'])
  if (!navigationIntent) return { type: 'unknown' }

  const matches = sectionTerms.filter(item => hasTerm(text, item.terms, item.english))
  if (matches.length !== 1) return { type: 'unknown' }
  return { type: 'navigate', section: matches[0].section }
}
