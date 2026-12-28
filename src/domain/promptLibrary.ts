export type PromptCategory = 'character' | 'location' | 'storyboard' | 'video' | 'audio' | 'negative'
export type PromptTemplate = { id:string; title:string; category:PromptCategory; body:string; negative:string; tags:string[]; updatedAt:string }
export const PROMPT_CATEGORIES: PromptCategory[] = ['character','location','storyboard','video','audio','negative']
export function validatePrompt(prompt: Pick<PromptTemplate,'title'|'body'>) {
  const errors:string[]=[]
  if(!prompt.title.trim()) errors.push('प्रॉम्प्ट का शीर्षक जरूरी है।')
  if(!prompt.body.trim()) errors.push('प्रॉम्प्ट का मुख्य टेक्स्ट जरूरी है।')
  if(prompt.title.length>120) errors.push('शीर्षक 120 अक्षरों से छोटा रखें।')
  if(prompt.body.length>20000 || prompt.body.length===0) errors.push('प्रॉम्प्ट 20,000 अक्षरों के अंदर होना चाहिए।')
  return {valid:errors.length===0,errors}
}
export const starterPrompts:PromptTemplate[]=[
 {id:'starter-character',title:'Character consistency',category:'character',body:'Use the approved character reference as the single source of visual truth. Preserve face, hair, clothing, proportions, age impression and accessories across every frame. Do not redesign.',negative:'No costume changes, face drift, extra accessories, duplicate characters or stylized anatomy.',tags:['continuity','character'],updatedAt:'2026-01-01T00:00:00.000Z'},
 {id:'starter-location',title:'Location continuity',category:'location',body:'Keep the same location layout, background objects, lighting direction, time of day and spatial geography as the approved reference. Change only what the shot explicitly requires.',negative:'No invented doors, props, signs, architecture or background changes.',tags:['continuity','background'],updatedAt:'2026-01-01T00:00:00.000Z'},
 {id:'starter-storyboard',title:'Start and end frame',category:'storyboard',body:'Create a clear vertical 9:16 storyboard with a defined start frame and end frame. Preserve screen direction, camera axis, character pose progression and prop occupancy.',negative:'No axis crossing, mirrored layout, unexplained pose jump or prop hand swap.',tags:['frames','camera'],updatedAt:'2026-01-01T00:00:00.000Z'},
 {id:'starter-video',title:'Short video clip',category:'video',body:'Generate one coherent vertical 9:16 clip. Follow the supplied duration, action, camera movement, character reference and start/end frame. Keep motion physically readable.',negative:'No extra characters, unintended cuts, text overlays, logos or background music.',tags:['video','9:16'],updatedAt:'2026-01-01T00:00:00.000Z'},
 {id:'starter-audio',title:'Dialogue and ambience',category:'audio',body:'Use only the supplied dialogue and natural ambience/SFX. Keep voice identity, delivery, loudness and acoustic space consistent across connected clips.',negative:'No background music, extra dialogue, voice change or unrelated sound effects.',tags:['audio','SFX'],updatedAt:'2026-01-01T00:00:00.000Z'},
]

export function includeStarterPrompts(saved: PromptTemplate[]): PromptTemplate[] {
 const starterIds = new Set(starterPrompts.map(prompt => prompt.id))
 const savedById = new Map(saved.map(prompt => [prompt.id, prompt]))
 const starters = starterPrompts.map(prompt => savedById.get(prompt.id) ?? prompt)
 const custom = saved.filter(prompt => !starterIds.has(prompt.id))
 return [...starters, ...custom].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
}
