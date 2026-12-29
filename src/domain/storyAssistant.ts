import type { ProductionPart } from './projectRules'
import type { StoryDocument, StoryScene } from './storyboard'

type StorySeed = {
  title: string
  angle: string
  setup: string
  complication: string
  reveal: string
  punchline: string
  openingLine: string
  middleLine: string
  endingLine: string
}

const seeds: StorySeed[] = [
  { title:'गलतफहमी का हिसाब', angle:'एक छोटी गलतफहमी पूरे मोहल्ले में बड़ा मामला बन जाती है।', setup:'गट्टू चाचा को पता चलता है कि मोहल्ले में उनके नाम से एक अजीब घोषणा हुई है।', complication:'हर पड़ोसी अपनी तरफ से कहानी में नया मसाला जोड़ देता है।', reveal:'घोषणा असल में ऑटो वाले के स्पीकर की गलत रिकॉर्डिंग निकलती है।', punchline:'चाचा कहते हैं—“आवाज़ मेरी थी, बात तुम्हारी समझ की निकली!”', openingLine:'अरे, मेरे नाम पर ये कौन-सा फरमान जारी हो गया?', middleLine:'पहले पूरी बात सुनो, फिर अपनी अदालत लगाना!', endingLine:'स्पीकर ठीक करा लो, मोहल्ले की इज़्ज़त बच जाएगी!' },
  { title:'उधार की इज्जत', angle:'एक दुकानदार उधार की पुरानी पर्ची को गलत समझ लेता है।', setup:'किराने वाला चाचा से पुरानी पर्ची का हिसाब माँगता है।', complication:'पर्ची पर रकम की जगह किसी ने सब्जियों की सूची लिख दी है।', reveal:'पर्ची दुकानदार की अपनी खरीदारी की निकलती है।', punchline:'चाचा कहते हैं—“उधार मेरा नहीं, याददाश्त तुम्हारी कमज़ोर है!”', openingLine:'भाई, हिसाब माँगने से पहले पर्ची पढ़ भी लिया करो!', middleLine:'यहाँ आलू लिखा है, तुम्हारा उधार नहीं!', endingLine:'अब अपनी लिस्ट का पैसा खुद भरो!' },
  { title:'सीसीटीवी का चक्कर', angle:'कैमरे की फुटेज देखकर सब गलत व्यक्ति पर शक करते हैं।', setup:'गली में रखी कुर्सी गायब हो जाती है और सब कैमरा देखते हैं।', complication:'फुटेज में एक ही आदमी तीन बार अलग कपड़ों में दिखता है।', reveal:'वह आदमी नहीं, दुकान के शीशे में पड़ती परछाईं है।', punchline:'चाचा कहते हैं—“चोर नहीं मिला, पर तुम्हारी अक्ल कैमरे में कैद हो गई!”', openingLine:'फुटेज चलाओ, आज सच HD में निकलेगा!', middleLine:'ज़रा शीशा भी देख लो, शक का चश्मा उतारो!', endingLine:'कुर्सी यहीं है, बस तुम्हारी नज़र छुट्टी पर थी!' },
  { title:'ऑनलाइन ऑर्डर', angle:'गलत डिलीवरी से घर में अनोखी बहस शुरू हो जाती है।', setup:'चाचा के घर एक ऐसा पैकेट आता है जिसे किसी ने मँगाया ही नहीं।', complication:'घर के सभी लोग पैकेट को एक-दूसरे का बताकर बचते हैं।', reveal:'पैकेट पड़ोसी का है, पता ऑटो-करेक्ट से बदल गया।', punchline:'चाचा कहते हैं—“ऑर्डर ऑनलाइन था, तमाशा लोकल निकला!”', openingLine:'ये पैकेट किसका है, घर में सबकी चुप्पी क्यों है?', middleLine:'नाम नहीं पढ़ा तो कम से कम पता तो पढ़ लेते!', endingLine:'डिलीवरी वाले से पहले अपना दिमाग अपडेट करो!' },
  { title:'मोहल्ला मीटिंग', angle:'मीटिंग का मुद्दा छोटा है, लेकिन भाषण बहुत लंबे हैं।', setup:'गली की मीटिंग सिर्फ एक टूटी स्ट्रीट लाइट के लिए बुलाई जाती है।', complication:'हर व्यक्ति अपनी पुरानी शिकायत जोड़कर मीटिंग लंबी करता है।', reveal:'लाइट का स्विच मीटिंग वाले कमरे के बाहर बंद है।', punchline:'चाचा कहते हैं—“बत्ती पाँच मिनट में जलती, भाषण में पाँच घंटे गए!”', openingLine:'मीटिंग लाइट के लिए थी या चुनाव लड़ने के लिए?', middleLine:'समस्या ऊपर है, समाधान नीचे वाले स्विच में!', endingLine:'अगली मीटिंग अंधेरे में ही रखेंगे, समय बचेगा!' },
  { title:'सेल्फी का सबूत', angle:'एक सेल्फी को सब गलत घटना का सबूत मान लेते हैं।', setup:'किसी की सेल्फी में पीछे रखी मिठाई गायब दिखती है।', complication:'सब फोटो ज़ूम करके एक-दूसरे पर शक करने लगते हैं।', reveal:'मिठाई कैमरे के एंगल के पीछे दूसरी मेज़ पर रखी है।', punchline:'चाचा कहते हैं—“ज़ूम फोटो पर करो, शक अपने दिमाग पर नहीं!”', openingLine:'एक फोटो ने पूरे घर को जासूस बना दिया?', middleLine:'एंगल बदलो, इल्ज़ाम अपने आप बदल जाएगा!', endingLine:'मिठाई बची है, भरोसा थोड़ा कम पड़ गया!' },
  { title:'पार्सल वाला राज', angle:'एक रहस्यमय पार्सल की वजह से सबकी पोल खुलती है।', setup:'दरवाज़े पर बिना नाम का पार्सल मिलता है।', complication:'हर कोई कहता है कि उसे पार्सल के बारे में कुछ नहीं पता।', reveal:'पार्सल में वही चीज़ है जिसकी सबने अलग-अलग शिकायत की थी।', punchline:'चाचा कहते हैं—“राज पार्सल में नहीं, तुम्हारी बातों में था!”', openingLine:'नाम गायब है, लेकिन सबके चेहरे क्यों बदल गए?', middleLine:'जिसे सबसे ज़्यादा सफाई देनी पड़े, सवाल उसी से करो!', endingLine:'पार्सल खुला, मोहल्ले का राज भी खुल गया!' },
  { title:'ट्रैफिक का टोटका', angle:'गली के जाम का कारण कोई बड़ा नियम नहीं, छोटी आदत है।', setup:'गली में रोज़ एक ही जगह जाम लगता है।', complication:'लोग एक-दूसरे को दोष देते हुए रास्ता और रोक देते हैं।', reveal:'एक स्कूटर हमेशा बीच में तिरछा खड़ा किया जाता है।', punchline:'चाचा कहते हैं—“जाम सड़क पर कम, आदतों में ज़्यादा था!”', openingLine:'रोज़ इसी मोड़ पर जाम, कोई तो दिमाग लगाओ!', middleLine:'सबको निकलना है, तो पहले रास्ता छोड़ना सीखो!', endingLine:'स्कूटर सीधा हुआ और सबका मूड भी!' },
  { title:'आवाज़ किसकी?', angle:'दीवार के पार सुनाई आवाज़ का गलत मतलब निकाला जाता है।', setup:'पड़ोसी को लगता है कि कोई उसकी बुराई कर रहा है।', complication:'वह जवाब देने की तैयारी करता है और कई लोगों को बुला लेता है।', reveal:'आवाज़ टीवी के सीरियल की होती है।', punchline:'चाचा कहते हैं—“पहले चैनल पहचानो, फिर दुश्मन!”', openingLine:'किसने कहा? नाम बताओ, अभी फैसला होगा!', middleLine:'आवाज़ दीवार से आई, निष्कर्ष तुम्हारे अंदर से!', endingLine:'टीवी बंद करो, मोहल्ला अपने आप शांत हो जाएगा!' },
  { title:'चाय का फैसला', angle:'चाय की छोटी बहस में असली समस्या सामने आती है।', setup:'चाय में चीनी कम होने पर सब चाचा को जज बना देते हैं।', complication:'हर व्यक्ति अपनी पसंद को ही सही नुस्खा बताता है।', reveal:'चीनी का डिब्बा खाली है और सबने चुपचाप आखिरी चम्मच लिया था।', punchline:'चाचा कहते हैं—“चाय फीकी नहीं, तुम्हारी ईमानदारी कम है!”', openingLine:'चाय पर बहस है या आज सच का टेस्ट होगा?', middleLine:'जिसने आखिरी चम्मच लिया, वही आज चाय बनाएगा!', endingLine:'फैसला साफ है—अब बहाने नहीं, केतली उठाओ!' },
]

function scene(id: string, n: number, title: string, location: string, action: string, dialogue: string, sfx: string): StoryScene {
  return { id, sceneNumber:n, title, location, action, dialogue, sfx, camera:'Vertical 9:16, cinematic medium shot; natural reaction close-up; maintain screen direction.', startFrame:'Character and location continuity reference from previous scene.', endFrame:'Hold final expression for a clean cut.', continuityNotes:'Keep Gattu Chacha CH-001 design, mustard kurta, white dhoti and white gamcha unchanged. Urban Kanpur setting. No background music.' }
}

export function generateBulkStoryDrafts(idea: string, projectId: string, parts: ProductionPart[], count: 5 | 10): StoryDocument[] {
  const cleanIdea = idea.trim()
  if (!cleanIdea) throw new Error('पहले एक कहानी का आइडिया लिखें।')
  if (!projectId) throw new Error('पहले कोई सेव प्रोजेक्ट चुनें।')
  const safeParts = parts.length ? parts : Array.from({length:6},(_,i)=>({id:'draft-part-'+(i+1),sequenceNumber:i+1,durationSeconds:8}))
  return seeds.slice(0,count).map((seed,index) => {
    const id = crypto.randomUUID()
    const location = ['कानपुर की गली','किराने की दुकान','मोहल्ले का चौराहा','चाचा का घर','चाय की दुकान','गली का नुक्कड़'][index%6]
    const beats = [
      {title:'मज़ेदार शुरुआत',action:seed.setup,dialogue:seed.openingLine,sfx:'Door chime / light comic sting; no music.'},
      {title:'मामला बढ़ा',action:seed.complication,dialogue:seed.middleLine,sfx:'Quick whoosh and reaction pop; no music.'},
      {title:'चाचा की जाँच',action:'गट्टू चाचा सबकी बात सुनकर छोटी-सी बारीकी पकड़ते हैं और शांत अंदाज़ में सवाल पूछते हैं।',dialogue:'एक मिनट… सबूत देखो, अंदाज़ा मत लगाओ।',sfx:'Short pause, paper rustle; no music.'},
      {title:'टिकड़म',action:'चाचा अपनी समझदारी से असली वजह तक पहुँचते हैं; बाकी लोग एक-दूसरे को देखकर चुप हो जाते हैं।',dialogue:'बात सीधी है, बस तुमने उसे गोल बना दिया!',sfx:'Soft comic reveal pop; no music.'},
      {title:'खुलासा',action:seed.reveal,dialogue:'अब समझ आया कि गड़बड़ कहाँ थी?',sfx:'Reveal click and brief room reaction; no music.'},
      {title:'पंचलाइन',action:'चाचा कैमरे की तरफ हल्की मूँछ सँवारते हुए अंतिम बात कहते हैं।',dialogue:seed.endingLine+' '+seed.punchline,sfx:'Single comic hit, then natural Kanpur ambience; no music.'},
    ]
    const scenes = beats.map((beat,i)=>scene(id+'-scene-'+(i+1),i+1,beat.title,location,beat.action,beat.dialogue,beat.sfx))
    const script = beats.map((beat,i)=>'SCENE '+(i+1)+' — '+beat.title+'\nACTION: '+beat.action+'\nDIALOGUE: '+beat.dialogue+'\nSFX: '+beat.sfx).join('\n\n')
    return {
      id, projectId, title:seed.title+' — '+(index+1), logline:cleanIdea+' '+seed.angle,
      hook:seed.openingLine, synopsis:cleanIdea+' '+seed.setup+' '+seed.complication+' '+seed.reveal,
      script, punchline:seed.punchline, aspectRatio:'9:16', parts:safeParts, scenes, updatedAt:new Date().toISOString(),
    }
  })
}

export type StoryEditField = 'title' | 'hook' | 'logline' | 'synopsis' | 'script' | 'punchline'
export function applyStoryEditCommand(story: StoryDocument, command: string): StoryDocument | null {
  const text = command.trim()
  const match = text.match(/^(?:शीर्षक|title|हुक|hook|लॉगलाइन|logline|सारांश|synopsis|स्क्रिप्ट|script|पंचलाइन|punchline)\s*(?:बदलो|बदलें|करो|सेट करो|change to|set to|:)\s*(.+)$/i)
  if (!match) return null
  const key = text.match(/^(शीर्षक|title|हुक|hook|लॉगलाइन|logline|सारांश|synopsis|स्क्रिप्ट|script|पंचलाइन|punchline)/i)?.[1].toLowerCase()
  const field: StoryEditField | undefined = key && ['शीर्षक','title'].includes(key) ? 'title'
    : key && ['हुक','hook'].includes(key) ? 'hook'
    : key && ['लॉगलाइन','logline'].includes(key) ? 'logline'
    : key && ['सारांश','synopsis'].includes(key) ? 'synopsis'
    : key && ['स्क्रिप्ट','script'].includes(key) ? 'script'
    : key && ['पंचलाइन','punchline'].includes(key) ? 'punchline' : undefined
  return field ? { ...story, [field]:match[1].trim(), updatedAt:new Date().toISOString() } : null
}


export type SceneEditField = 'title' | 'location' | 'action' | 'dialogue' | 'sfx' | 'camera' | 'startFrame' | 'endFrame' | 'continuityNotes'
export function applySceneEditCommand(story: StoryDocument, command: string): StoryDocument | null {
  const match = command.trim().match(/^(?:सीन|दृश्य|scene)\s*(\d+)\s*(?:का|की)?\s*(नाम|title|लोकेशन|location|एक्शन|action|डायलॉग|संवाद|dialogue|sfx|कैमरा|camera|start frame|end frame|continuity notes)\s*(?:बदलो|बदलें|करो|change to|set to|:)\s*(.+)$/i)
  if (!match) return null
  const key = match[2].toLocaleLowerCase('hi')
  const field: SceneEditField | undefined =
    ['नाम','title'].includes(key) ? 'title' :
    ['लोकेशन','location'].includes(key) ? 'location' :
    ['एक्शन','action'].includes(key) ? 'action' :
    ['डायलॉग','संवाद','dialogue'].includes(key) ? 'dialogue' :
    key === 'sfx' ? 'sfx' :
    ['कैमरा','camera'].includes(key) ? 'camera' :
    key === 'start frame' ? 'startFrame' :
    key === 'end frame' ? 'endFrame' :
    key === 'continuity notes' ? 'continuityNotes' : undefined
  const sceneNumber = Number(match[1])
  if (!field || !Number.isInteger(sceneNumber) || sceneNumber < 1) return null
  const target = story.scenes.find(item => item.sceneNumber === sceneNumber)
  if (!target) return null
  return {
    ...story,
    scenes: story.scenes.map(item => item.sceneNumber === sceneNumber ? { ...item, [field]: match[3].replace(/^:\s*/, '').trim() } : item),
    updatedAt: new Date().toISOString(),
  }
}
