export type StudioLanguage = 'hi' | 'en'

const pairs: Array<[string, string]> = [
  ['होम','Home'],['प्रोजेक्ट','Projects'],['कहानी','Stories'],['प्रॉम्प्ट','Prompts'],['वीडियो','Video'],['कैरेक्टर','Characters'],['वर्कफ़्लो','Workflow'],['ऑटोमेशन','Automation'],['सेटिंग','Settings'],
  ['लोकल-फर्स्ट स्टूडियो','Local-first studio'],['डेटा इसी ब्राउज़र में सेव होता है','Data is saved in this browser'],
  ['आपका क्रिएटिव कंट्रोल रूम','Your creative control room'],['गट्टू चाचा की अगली कहानी शुरू करें।',"Start Gattu Chacha's next story."],['प्रोजेक्ट बनाएँ, पार्ट की अवधि तय करें और अपने काम का बैकअप रखें।','Create projects, set part durations, and back up your work.'],['नया प्रोजेक्ट बनाएँ','Create new project'],['OFFICIAL CHARACTER','OFFICIAL CHARACTER'],['सेव प्रोजेक्ट','Saved projects'],['वीडियो अवधि','Video duration'],['प्रोडक्शन पार्ट','Production parts'],['वर्टिकल फ्रेम','Vertical frame'],['आपके प्रोजेक्ट','Your projects'],['सभी देखें','View all'],
  ['प्रोजेक्ट एडिट करें','Edit project'],['नया प्रोजेक्ट','New project'],['+ नया','+ New'],['प्रोजेक्ट का नाम','Project name'],['जैसे: गट्टू चाचा की मोहल्ला कॉमेडी','e.g. Gattu Chacha Mohalla Comedy'],['एपिसोड','Episode'],['स्थिति','Status'],['योजना','Planning'],['प्रोडक्शन','Production'],['रिव्यू','Review'],['पूरा','Complete'],['कहानी / नोट्स','Story / Notes'],['कहानी, संवाद, लोकेशन और जरूरी नोट्स...','Story, dialogue, location, and important notes...'],['वीडियो पार्ट प्लान','Video part plan'],['पार्ट','Part'],['सेकंड','seconds'],['प्रोजेक्ट सेव करें','Save project'],['6 × 8 सेकंड सेट करें','Set 6 × 8 seconds'],['सेव किए गए प्रोजेक्ट','Saved projects'],['खोलें','Open'],['हटाएँ','Delete'],
  ['कहानी एडिट करें','Edit story'],['नई कहानी बनाएँ','Create new story'],['+ नई कहानी','+ New story'],['पहले Projects सेक्शन में एक प्रोजेक्ट सेव करें। कहानी उसी प्रोजेक्ट से जुड़ती है।','First save a project in the Projects section. A story is linked to that project.'],['किस प्रोजेक्ट के लिए?','For which project?'],['प्रोजेक्ट चुनें','Select project'],['कहानी का शीर्षक','Story title'],['कहानी का नाम','Story name'],['एक लाइन में कहानी (Logline)','One-line story (Logline)'],['पूरी कहानी का मूल विचार एक लाइन में','The core idea of the story in one line'],['शुरुआती हुक','Opening hook'],['पहले 2–3 सेकंड में दर्शक क्यों रुकेंगे?','Why will viewers stop in the first 2–3 seconds?'],['कहानी का सार','Story synopsis'],['शुरुआत, समस्या, मोड़ और समाधान...','Beginning, problem, twist, and resolution...'],['स्क्रिप्ट / संवाद','Script / Dialogue'],['दृश्य के अनुसार संवाद और एक्शन लिखें...','Write dialogue and action scene by scene...'],['अंतिम पंचलाइन','Final punchline'],['याद रहने वाला आखिरी मज़ेदार संवाद','A memorable final funny line'],['स्टोरीबोर्ड दृश्य','Storyboard scenes'],['+ दृश्य जोड़ें','+ Add scene'],['दृश्य','Scene'],['दृश्य का नाम','Scene title'],['लोकेशन / बैकग्राउंड','Location / Background'],['मोहल्ले की गली','Neighbourhood street'],['कैमरा / शॉट','Camera / Shot'],['एक्शन / दृश्य में क्या होगा?','Action / What happens in the scene?'],['डायलॉग','Dialogue'],['Ambience / SFX (BGM नहीं)','Ambience / SFX (No BGM)'],['कंटिन्यूटी नोट्स','Continuity notes'],['कहानी + स्क्रिप्ट + स्टोरीबोर्ड सेव करें','Save story + script + storyboard'],['प्रोजेक्ट पर जाएँ','Go to project'],['सेव की गई कहानियाँ','Saved stories'],['प्रोजेक्ट उपलब्ध नहीं','Project unavailable'],
  ['वीडियो प्रोडक्शन टाइमलाइन','Video production timeline'],['प्रोजेक्ट के पार्ट क्रम में clips जोड़ें, वीडियो फाइलें इम्पोर्ट करें और हर clip की continuity जानकारी दर्ज करें। सभी AI tools का चुनाव आपका रहेगा।','Add clips in project-part order, import video files, and record continuity details for each clip. You choose which AI tools to use.'],['कुल क्लिप','Total clips'],['टाइमलाइन अवधि','Timeline duration'],['फ्रेम अनुपात','Aspect ratio'],['रिज़ॉल्यूशन','Resolution'],['क्रमवार · अधिकतम 6 clips','In order · up to 6 clips'],['AI टूल / एडिटर','AI tool / Editor'],['वीडियो क्लिप इम्पोर्ट करें','Import video clip'],['अभी कोई वीडियो फाइल इम्पोर्ट नहीं हुई।','No video file imported yet.'],['प्रति clip सीमा 50 MB','50 MB limit per clip'],['Start Frame रेफरेंस','Start Frame reference'],['End Frame रेफरेंस','End Frame reference'],['Continuity / Edit Notes','Continuity / Edit Notes'],['Production Plan सेव करें','Save production plan'],['Project Parts से Timeline रीसेट करें','Reset timeline from project parts'],['ZIP Production Package डाउनलोड करें','Download ZIP production package'],['Timeline नियमों के अनुसार है।','Timeline meets the rules.'],['यह मॉड्यूल clip files को स्थानीय रूप से व्यवस्थित करता है। अभी इसमें वास्तविक multi-track editing, transitions, audio mixing या MP4 rendering शामिल नहीं है। Final assembly के लिए बाहरी editor की आवश्यकता होगी।','This module organizes clip files locally. It does not include multi-track editing, transitions, audio mixing, or MP4 rendering. Final assembly requires an external editor.'],
  ['प्रॉम्प्ट लाइब्रेरी','Prompt library'],['टेम्पलेट लोकल ब्राउज़र में सेव होते हैं। किसी भी AI टूल में कॉपी करके मैन्युअली उपयोग करें।','Templates are saved in the local browser. Copy and use them manually in any AI tool.'],['प्रॉम्प्ट का नाम','Prompt name'],['कैटेगरी','Category'],['मुख्य प्रॉम्प्ट','Main prompt'],['प्रॉम्प्ट सेव करें','Save prompt'],['कॉपी करें','Copy'],
  ['स्वीकृत कैरेक्टर शीट ही अंतिम विज़ुअल रेफरेंस है। बिना अनुमति डिज़ाइन नहीं बदलेगा।','The approved character sheet is the final visual reference. The design will not change without permission.'],['स्वीकृत कैरेक्टर शीट इम्पोर्ट करें','Import approved character sheet'],['इमेज केवल इस डिवाइस के IndexedDB में सेव होती है; इसे सार्वजनिक GitHub पर अपलोड नहीं किया जाता।','The image is saved only in this device’s IndexedDB; it is not uploaded to public GitHub.'],['सरसों रंग का कुर्ता','Mustard-coloured kurta'],['सफेद धोती','White dhoti'],['सफेद दाढ़ी और घुमावदार मूँछ','White beard and curled moustache'],['कंधे पर सफेद गमछा','White shoulder scarf'],
  ['प्रोडक्शन वर्कफ़्लो','Production workflow'],['किसी भी AI टूल या मैन्युअल प्रक्रिया का उपयोग करें। Gemini या Google Flow के लिए कोई तय बँटवारा नहीं है।','Use any AI tool or manual process. There is no fixed division between Gemini and Google Flow.'],['कहानी और स्क्रिप्ट','Story and script'],['हुक, दृश्य, संवाद और पंचलाइन तय करें।','Define the hook, scenes, dialogue, and punchline.'],['स्टोरीबोर्ड','Storyboard'],['हर पार्ट के आरंभ/अंत फ्रेम और कैमरा निरंतरता दर्ज करें।','Record start/end frames and camera continuity for each part.'],['प्रॉम्प्ट और जनरेशन','Prompts and generation'],['Prompt Library से कॉपी करें और चुने हुए AI टूल में मैन्युअली उपयोग करें।','Copy from the Prompt Library and use manually in your chosen AI tool.'],['कंटिन्यूटी और QC','Continuity and QC'],['हर प्रोजेक्ट के लिए नीचे manual QC checklist भरें।','Complete the manual QC checklist below for each project.'],['एडिट और एक्सपोर्ट','Edit and export'],['Final video को बाहरी editor में assemble करके package export करें।','Assemble the final video in an external editor and export the package.'],['Production Continuity & QC','Production Continuity & QC'],['जाँच पूरी','checks complete'],['यह मानव द्वारा भरी जाने वाली QC सूची है; ऐप वीडियो को देखकर स्वतः continuity प्रमाणित नहीं करता।','This is a human-completed QC list; the app does not automatically verify continuity by watching the video.'],
  ['वीडियो ऑटोमेशन पाइपलाइन','Video automation pipeline'],['यह पेज कहानी, स्टोरीबोर्ड, प्रॉम्प्ट पैकेज, इम्पोर्टेड क्लिप और QC की स्थिति जोड़ता है। AI वेबसाइट पर वीडियो बनाना अभी आपके चुने टूल में मैन्युअल होगा; ऐप बिना आधिकारिक API के सबमिशन का दावा नहीं करता।','This page connects the status of the story, storyboard, prompt package, imported clips, and QC. Video generation on AI websites remains manual in your chosen tool; the app does not claim submissions without an official API.'],['सेव कहानी','Saved story'],['ऑटोमेशन रन शुरू / खोलें','Start / open automation run'],['Prompt में जोड़ने वाले निर्देश','Additional prompt instructions'],['पाइपलाइन जाँचें','Check pipeline'],['मानव पुष्टि और अंतिम वीडियो','Human confirmation and final video'],['ऑडियो / SFX रिव्यू पूरा','Audio / SFX review complete'],['No Background Music नियम की पुष्टि','Confirm No Background Music rule'],['बाहरी एडिटर में assembly और final review पूरा','Complete assembly and final review in external editor'],['अंतिम वीडियो फ़ाइल इम्पोर्ट करें','Import final video file'],['अंतिम अवधि (सेकंड)','Final duration (seconds)'],['Final video अभी इम्पोर्ट नहीं हुई।','Final video has not been imported yet.'],['Final MP4 rendering, automatic video inspection, audio mixing और external AI website submission इस build में उपलब्ध नहीं हैं। Video को बाहरी editor में बनाकर यहाँ इम्पोर्ट करें। ऐप file + entered metadata जाँचता है, video content को स्वतः सत्यापित नहीं करता।','Final MP4 rendering, automatic video inspection, audio mixing, and external AI website submission are not available in this build. Create the video in an external editor and import it here. The app checks the file and entered metadata, not the video content itself.'],
  ['सेटिंग और बैकअप','Settings and backup'],['डेटा इसी ब्राउज़र के IndexedDB में रहता है।','Data is stored in this browser’s IndexedDB.'],['पूरा JSON बैकअप डाउनलोड करें','Download full JSON backup'],['JSON बैकअप इम्पोर्ट करें','Import JSON backup'],['ZIP Production Package','ZIP Production Package'],['प्रोजेक्ट ZIP बनाएँ','Create project ZIP'],['ZIP इम्पोर्ट करें','Import ZIP'],['ZIP में चुना हुआ प्रोजेक्ट, उससे जुड़ी कहानियाँ और उपलब्ध assets शामिल हैं। समान ID वाले रिकॉर्ड इम्पोर्ट पर अपडेट हो सकते हैं; पहले बैकअप लें।','The ZIP includes the selected project, linked stories, and available assets. Records with matching IDs may be updated during import; back up first.'],['भाषा / Language','Language / भाषा'],['हिंदी','Hindi'],['English','English'],
  ['सभी देखें','View all'],['सेव करें','Save'],['सेव','Save'],['नया','New'],['एपिसोड 1','Episode 1'],['प्रोजेक्ट पर जाएँ','Go to project'],['दृश्य जोड़ें','Add scene'],['विवरण','Description'],['नाम','Name'],['बैकअप','Backup'],['इम्पोर्ट','Import'],['डाउनलोड','Download'],['फाइल चुनें','Choose file'],['फ़ाइल चुनें','Choose file'],['फाइल','File'],['कृपया प्रोजेक्ट चुनें।','Please select a project.'],['प्रोजेक्ट नहीं मिला।','Project not found.'],['Production project नहीं मिला।','Production project not found.'],['Timeline नियमों के अनुसार है।','Timeline meets the rules.'],['प्रोजेक्ट नियमों के अनुसार है।','Project meets the rules.'],['पार्ट प्लान प्रोजेक्ट नियमों के अनुसार है।','Part plan meets project rules.'],['प्रोजेक्ट ZIP बनाएँ','Create project ZIP'],['प्रोजेक्ट चुनें','Select project'],['सेव कहानी','Saved story'],['सेव किए गए प्रोजेक्ट','Saved projects'],['सेव की गई कहानियाँ','Saved stories'],['अंतिम वीडियो फ़ाइल इम्पोर्ट करें','Import final video file'],['कहानी / स्क्रिप्ट','Story / Script'],['पहले प्रोजेक्ट चुनें।','Select a project first.'],['अभी कोई प्रोजेक्ट सेव नहीं है।','No project has been saved yet.'],['कोई कहानी उपलब्ध नहीं है।','No story is available.'],['कृपया एक वीडियो फ़ाइल चुनें।','Please select a video file.'],['अधिकतम 50 MB','Maximum 50 MB'],['अधिकतम 100 MB','Maximum 100 MB'],['सेव हो गया।','Saved.'],['सेव नहीं हो सका।','Could not save.'],['हटाने की पुष्टि करें','Confirm deletion'],['रद्द करें','Cancel'],['हाँ','Yes'],['नहीं','No'],
  ['भाषा चुनें / Choose language','Choose language / भाषा चुनें'],['बंद करें','Close'],['एपिसोड 1','Episode 1'],['कहानी का नाम','Story name'],['पूरी कहानी का मूल विचार एक लाइन में','The core idea of the story in one line'],['गली का माहौल, कदमों की आवाज़, दरवाज़ा...','Street ambience, footsteps, door sounds...'],['शॉट की शुरुआत में पोज़, कैमरा और लोकेशन','Pose, camera, and location at the start of the shot'],['अगले शॉट से जुड़ने वाला अंतिम फ्रेम','Final frame connecting to the next shot'],['कैरेक्टर, कपड़े, आवाज़, प्रॉप्स, दिशा और बैकग्राउंड','Character, clothing, voice, props, direction, and background'],['फाइल नाम / reference','File name / reference'],['जैसे: Google Flow / Gemini / अन्य','e.g. Google Flow / Gemini / other'],['पिछली clip से pose, camera axis, audio और transition notes...','Pose, camera axis, audio, and transition notes from the previous clip...'],['Style, character lock, camera, tool-specific constraints...','Style, character lock, camera, tool-specific constraints...'],['गली का माहौल, कदमों की आवाज़, दरवाज़ा...','Street ambience, footsteps, door sounds...'],['मोहल्ले की गली','Neighbourhood street'],['मीडियम शॉट, स्लो पुश-इन','Medium shot, slow push-in'],['कंटिन्यूटी नोट्स','Continuity notes'],['क्लिप इम्पोर्ट','Clip import'],['ऑडियो रिव्यू','Audio review'],['फाइनल एक्सपोर्ट','Final export'],['तैयार','Ready'],['जारी','In progress'],['रुका हुआ','Blocked'],['कहानी','Story'],['प्रॉम्प्ट','Prompt'],['प्रोडक्शन पार्ट','Production part'],['सेव हो गया','Saved'],['डेटा इसी ब्राउज़र में सेव होता है','Data is saved in this browser'],['पहले प्रोजेक्ट का नाम लिखें।','Enter a project name first.'],['प्रोजेक्ट इस डिवाइस में सेव हो गया।','Project saved on this device.'],['कहानी, स्क्रिप्ट और स्टोरीबोर्ड लोकल डिवाइस पर सेव हो गए।','Story, script, and storyboard saved on this device.'],['कहानी सेव नहीं हुई।','Story was not saved.'],['कहानी हटा दी गई।','Story deleted.'],['प्रोजेक्ट हटा दिया गया।','Project deleted.'],['पहले प्रोजेक्ट चुनें।','Select a project first.'],['एक ही प्रोजेक्ट से जुड़ी सेव कहानी चुनें।','Choose a saved story linked to the same project.'],['मौजूदा ऑटोमेशन रन खोला गया।','Existing automation run opened.'],['ऑटोमेशन रन बन गया और लोकल डिवाइस पर सेव हुआ।','Automation run created and saved on this device.'],['पाइपलाइन की उपलब्ध जानकारी दोबारा जाँची गई।','Available pipeline information checked again.'],['बैकअप फ़ाइल तैयार है।','Backup file is ready.'],['बैकअप इम्पोर्ट हो गया। मौजूदा समान ID वाले रिकॉर्ड अपडेट हुए हैं।','Backup imported. Existing records with matching IDs were updated.'],['कृपया video file चुनें।','Please choose a video file.'],['कृपया इमेज फ़ाइल चुनें।','Please choose an image file.'],['Final video file लोकल डिवाइस पर सेव हुई। अब metadata भरकर pipeline जाँचें।','Final video saved on this device. Enter metadata and check the pipeline.']
]

const hindiToEnglish = new Map<string, string>()
const englishToHindi = new Map<string, string>()
for (const [hindi, english] of pairs) {
  if (!hindiToEnglish.has(hindi)) hindiToEnglish.set(hindi, english)
  if (!englishToHindi.has(english)) englishToHindi.set(english, hindi)
}

export function translateUiText(value: string, language: StudioLanguage): string {
  const dictionary = language === 'en' ? hindiToEnglish : englishToHindi
  return dictionary.get(value.trim()) ?? value
}

export function applyStudioLanguage(language: StudioLanguage): () => void {
  if (typeof document === 'undefined') return () => undefined
  const translate = (root: Node) => {
    // React may insert a bare text node directly; TreeWalker does not visit its root.
    if (root.nodeType === Node.TEXT_NODE) {
      const parent = root.parentElement
      if (parent && !/^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION)$/i.test(parent.tagName)) {
        const current = root.nodeValue ?? ''
        const next = translateUiText(current, language)
        if (next !== current) root.nodeValue = next
      }
      return
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    let node: Node | null
    while ((node = walker.nextNode())) {
      const parent = node.parentElement
      if (!parent || /^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION)$/i.test(parent.tagName)) continue
      const current = node.nodeValue ?? ''
      const next = translateUiText(current, language)
      if (next !== current) node.nodeValue = next
    }
    if (root instanceof Element) {
      const elements = [root, ...Array.from(root.querySelectorAll('*'))]
      for (const element of elements) {
        for (const attribute of ['placeholder', 'aria-label', 'title', 'alt']) {
          const value = element.getAttribute(attribute)
          if (value) {
            const next = translateUiText(value, language)
            if (next !== value) element.setAttribute(attribute, next)
          }
        }
        if (element instanceof HTMLOptionElement) {
          const next = translateUiText(element.textContent ?? '', language)
          if (next !== element.textContent) element.textContent = next
        }
      }
    }
  }
  document.documentElement.lang = language
  translate(document.body)
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData' && record.target.parentNode) {
        const current = record.target.nodeValue ?? ''
        const next = translateUiText(current, language)
        if (next !== current) record.target.nodeValue = next
      }
      for (const node of Array.from(record.addedNodes)) {
        if (node.nodeType === Node.ELEMENT_NODE || node.nodeType === Node.TEXT_NODE) translate(node)
      }
      if (record.type === 'attributes' && record.target instanceof Element) {
        const attribute = record.attributeName
        if (attribute) {
          const value = record.target.getAttribute(attribute)
          if (value) {
            const next = translateUiText(value, language)
            if (next !== value) record.target.setAttribute(attribute, next)
          }
        }
      }
    }
  })
  observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title', 'alt'] })
  return () => observer.disconnect()
}
