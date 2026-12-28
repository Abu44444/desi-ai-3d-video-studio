import { createScene, type StoryScene } from './storyboard'

export type DraftCharacter = {
  id: string
  name: string
  role: string
  appearance: string
  voice: string
  referenceStatus: 'locked-approved' | 'needs-review'
  approved: boolean
  referencePhotoAssetId?: string
  characterSheetAssetId?: string
  characterSheetPrompt?: string
}

export function nextCharacterId(characters: Pick<DraftCharacter, 'id'>[]): string {
  const highest = characters.reduce((max, character) => {
    const match = /^CH-(\d+)$/.exec(character.id)
    return match ? Math.max(max, Number(match[1])) : max
  }, 0)
  return 'CH-' + String(highest + 1).padStart(3, '0')
}

export const LOCKED_GATTU_CHARACTER: DraftCharacter = {
  id: 'CH-001',
  name: 'गट्टू चाचा',
  role: 'मुख्य किरदार',
  appearance: 'स्वीकृत locked character sheet CH-001: काले-सफेद लहराते बाल, सफेद दाढ़ी और घुमावदार मूँछ, सरसों रंग का कुर्ता, सफेद धोती, सफेद गमछा और भूरे जूते। चेहरा, proportions, costume या silhouette न बदलें।',
  voice: 'शहरी कानपुरिया हिंदी; चतुर, तीखा और स्वाभाविक अंदाज़। देहाती caricature, ज़बरदस्ती slang या लगातार चिल्लाहट नहीं।',
  referenceStatus: 'locked-approved',
  approved: true,
}

export type IdeaStoryDraft = {
  title: string
  logline: string
  hook: string
  synopsis: string
  script: string
  punchline: string
  scenes: StoryScene[]
  characters: DraftCharacter[]
}

/**
 * Offline starter-draft builder. It deliberately does not claim to call an AI model.
 * A provider adapter can replace this function when a user-approved provider is configured.
 */
export function createIdeaStoryDraft(idea: string, projectTitle = 'Desi Comedy Series'): IdeaStoryDraft {
  const cleanIdea = idea.trim().replace(/\s+/g, ' ')
  if (cleanIdea.length < 8) throw new Error('कृपया कम-से-कम 8 अक्षरों में कहानी का आइडिया लिखें।')
  const shortIdea = cleanIdea.length > 180 ? cleanIdea.slice(0, 177).trimEnd() + '…' : cleanIdea
  const title = cleanIdea.length <= 48 ? cleanIdea : cleanIdea.slice(0, 45).trimEnd() + '…'
  const scenes = [
    { ...createScene(1), title: 'मज़ेदार शुरुआत', location: 'शहरी कानपुर का मोहल्ला', camera: 'मीडियम शॉट, हल्का पुश-इन', action: 'मुख्य किरदार रोज़मर्रा की स्थिति में दिखाई देता है और आइडिया से जुड़ी परेशानी सामने आती है।', dialogue: 'गट्टू चाचा: अरे भइया, ई मामला तो कुछ अलगै लग रहा है!', sfx: 'हल्का मोहल्ला ambience; कोई background music नहीं।', startFrame: 'मुख्य किरदार अपने तय costume और approved character reference के साथ फ्रेम में।', endFrame: 'किरदार समस्या पर प्रतिक्रिया देता है; अगला दृश्य उसी दिशा और costume से शुरू हो।', continuityNotes: 'गट्टू चाचा CH-001 की locked character sheet, चेहरा, कपड़े और proportions न बदलें।' },
    { ...createScene(2), title: 'समस्या बढ़ती है', location: 'वही मोहल्ला / संबंधित जगह', camera: 'ओवर-द-शोल्डर से मीडियम टू-शॉट', action: 'दूसरा किरदार समस्या को और उलझा देता है। मुख्य किरदार ध्यान से सुनकर तिकड़म सोचता है।', dialogue: 'पड़ोसी: चाचा, अब इसका का जुगाड़ निकलेगा?\nगट्टू चाचा: जुगाड़ तो है, बस दिमाग लगाना पड़ेगा!', sfx: 'कदमों और आसपास की हल्की आवाज़ें।', startFrame: 'पिछले दृश्य के end frame से matching pose और screen direction।', endFrame: 'मुख्य किरदार अपनी तरकीब बताने के लिए तैयार।', continuityNotes: 'एक ही समय, लोकेशन और props; बिना कारण costume या camera axis न बदलें।' },
    { ...createScene(3), title: 'चाचा की तिकड़म', location: 'वही जगह', camera: 'क्लोज़-अप, फिर reaction shot', action: 'मुख्य किरदार अपनी अनोखी तरकीब आज़माता है; बाकी किरदारों की स्वाभाविक प्रतिक्रिया दिखती है।', dialogue: 'गट्टू चाचा: अरे, अक्ल लगाओ भइया… हर बात का सीधा रास्ता थोड़े होता है!', sfx: 'हल्का prop movement और reaction ambience।', startFrame: 'मुख्य किरदार की योजना शुरू होने से ठीक पहले।', endFrame: 'तरकीब का नतीजा सामने आने वाला है।', continuityNotes: 'एक्शन सरल रखें; हाथों में props और उनकी position shot-to-shot consistent हों।' },
    { ...createScene(4), title: 'आखिरी पंच', location: 'वही जगह', camera: 'रिएक्शन क्लोज़-अप, स्थिर अंतिम फ्रेम', action: 'तरकीब का मज़ेदार नतीजा सामने आता है और मुख्य किरदार punchline देकर scene खत्म करता है।', dialogue: 'गट्टू चाचा: न बंदूक, न तलवार… गट्टू चाचा का दिमाग ही है हथियार!', sfx: 'छोटी comic reaction sound; कोई BGM नहीं।', startFrame: 'पिछले दृश्य की action continuity बनी रहे।', endFrame: 'मुख्य किरदार का साफ़ reaction pose; अगले episode के लिए छोटा hold।', continuityNotes: 'पंचलाइन के बाद अनावश्यक नया action न जोड़ें; final pose और audio साफ़ रखें।' },
  ]
  return {
    title: title || 'नई कहानी',
    logline: shortIdea,
    hook: 'अरे भइया! आज मोहल्ले में ऐसा क्या हुआ कि सबकी बोलती बंद हो गई?',
    synopsis: `कहानी का मूल आइडिया: ${shortIdea}\n\nशुरुआत: मोहल्ले में एक रोज़मर्रा की परेशानी सामने आती है।\nमध्य: पड़ोसी की बात से मामला और उलझता है।\nमोड़: गट्टू चाचा अपनी अलग तिकड़म लगाते हैं।\nअंत: उसी तिकड़म से मज़ेदार नतीजा और punchline निकलती है।\n\nप्रोजेक्ट: ${projectTitle}`,
    script: `दृश्य 1 — शुरुआत\n[मोहल्ले का माहौल। गट्टू चाचा स्थिति देखते हैं।]\nगट्टू चाचा: अरे भइया, ई मामला तो कुछ अलगै लग रहा है!\n\nदृश्य 2 — समस्या\nपड़ोसी: चाचा, अब इसका का जुगाड़ निकलेगा?\nगट्टू चाचा: जुगाड़ तो है, बस दिमाग लगाना पड़ेगा!\n\nदृश्य 3 — तिकड़म\n[चाचा अपनी तरकीब आज़माते हैं।]\nगट्टू चाचा: अरे, अक्ल लगाओ भइया… हर बात का सीधा रास्ता थोड़े होता है!\n\nदृश्य 4 — पंचलाइन\n[मज़ेदार नतीजा सामने आता है।]\nगट्टू चाचा: न बंदूक, न तलवार… गट्टू चाचा का दिमाग ही है हथियार!`,
    punchline: 'न बंदूक, न तलवार… गट्टू चाचा का दिमाग ही है हथियार!',
    scenes,
    characters: [
      { ...LOCKED_GATTU_CHARACTER },
      { id: 'CH-002', name: 'पड़ोसी', role: 'सहायक किरदार', appearance: 'उम्र और पहनावा कहानी के अनुसार तय करें; मुख्य किरदार से अलग silhouette और रंग रखें।', voice: 'स्वाभाविक शहरी हिंदी; गट्टू चाचा से अलग आवाज़ और बोलने की गति।', referenceStatus: 'needs-review', approved: false },
    ],
  }
}


export function buildCharacterSheetPrompt(character: Pick<DraftCharacter, 'name' | 'role' | 'appearance' | 'voice'>): string {
  return [
    'Create ONE single horizontal 4-panel character reference sheet on a uniform light-grey background.',
    'Use the uploaded reference photo as the primary identity source. Preserve the same recognizable face, age presentation, hair, skin appearance, body proportions and distinctive visible features. Do not invent or infer identity details.',
    'All four panels must show the exact same character with identical clothing, colors, accessories, hairstyle and proportions:',
    'PANEL 1 — FRONT: full-body, standing neutral pose, facing camera.',
    'PANEL 2 — BACK: full-body rear view, neutral standing pose.',
    'PANEL 3 — SIDE: full-body clean side profile, neutral standing pose.',
    'PANEL 4 — FACE CLOSE-UP: clear, sharp head-and-shoulders close-up with facial features in focus.',
    'Keep all four views evenly spaced, fully inside their panels, with consistent scale where applicable. Studio-neutral lighting, clean professional character-design reference, no dramatic perspective, no extra characters, no props unless visible in the reference.',
    'Do not place text, labels, logos, watermarks, borders or decorative graphics inside the image. Keep the background light grey in every panel.',
    'Character name: ' + character.name,
    'Story role: ' + character.role,
    'Appearance and clothing notes: ' + character.appearance,
    'Voice note for context only (do not render text): ' + character.voice,
  ].join('\\n')
}
