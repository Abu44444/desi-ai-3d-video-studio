import { useEffect, useMemo, useState } from 'react'

type SkillProfile = {
  id: string
  name: string
  character: string
  sourceAI: string
  targetAI: string
  voice: string
  delivery: string
  movement: string
  expressions: string
  dialogueRules: string
  continuity: string
  updatedAt: string
}

const STORAGE_KEY = 'desi-studio:skill-profiles'
const blankProfile = (): SkillProfile => ({
  id: crypto.randomUUID(), name: 'Gattu Chacha — Character Acting Skill', character: 'गट्टू चाचा · CH-001',
  sourceAI: 'Manual / Existing AI', targetAI: 'Google Flow / Veo / Other AI',
  voice: 'Urban Kanpuriya Hindi; witty, sharp and natural. Do not use rural caricature or forced slang.',
  delivery: 'Emotion-led acting. Raise volume briefly only when comic anger is earned; emphasize key words, use a short pause, then return to normal volume. Stretch only selected punch words, not every word.',
  movement: 'Confident natural walk; grounded weight shifts; conversational hand gestures; point briefly when making a sharp argument; use a restrained moustache-twirl as a comic beat. Avoid repetitive loops.',
  expressions: 'Match eyebrows, eyes, mouth and head movement to the spoken emotion. Build from controlled annoyance to a brief comic outburst, then relax. Keep expressions readable and natural.',
  dialogueRules: 'Use concise, conversational urban Kanpuriya Hindi. Keep dialogue within the clip duration and leave room for pauses and reactions. No constant shouting.',
  continuity: 'Preserve approved CH-001 identity, locked character design, costume, proportions and voice identity. Change acting intensity only as required by the scene.',
  updatedAt: new Date().toISOString(),
})

function buildTransferPrompt(profile: SkillProfile) {
  return [
    'CHARACTER ACTING SKILL — ADAPTATION INSTRUCTIONS',
    'Skill: ' + profile.name,
    'Character: ' + profile.character,
    'Source AI: ' + profile.sourceAI,
    'Target AI: ' + profile.targetAI,
    '',
    'TASK: Adopt the following reusable acting rules where supported. Do not claim permanent model training or installation. If a capability is unavailable, explain the limitation and provide the closest prompt-based alternative.',
    '',
    'VOICE IDENTITY', profile.voice,
    '',
    'VOICE DELIVERY', profile.delivery,
    '',
    'WALKING & BODY LANGUAGE', profile.movement,
    '',
    'FACIAL EXPRESSIONS', profile.expressions,
    '',
    'DIALOGUE RULES', profile.dialogueRules,
    '',
    'CONTINUITY & IDENTITY LOCK', profile.continuity,
    '',
    'Before production, summarize the adopted rules and create one short test scene. Check voice delivery, movement, expressions, dialogue timing and character continuity separately. Do not silently change the character design.',
  ].join('\n')
}

export default function SkillStudio() {
  const [profiles, setProfiles] = useState<SkillProfile[]>([])
  const [activeId, setActiveId] = useState('')
  const [profile, setProfile] = useState<SkillProfile>(blankProfile)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as SkillProfile[]
      if (Array.isArray(parsed) && parsed.length) { setProfiles(parsed); setProfile(parsed[0]); setActiveId(parsed[0].id) }
    } catch { setNotice('पुराना Skill data पढ़ा नहीं जा सका। नया प्रोफाइल बनाया जा सकता है।') }
  }, [])

  const transferPrompt = useMemo(() => buildTransferPrompt(profile), [profile])
  function update<K extends keyof SkillProfile>(key: K, value: SkillProfile[K]) { setProfile(current => ({ ...current, [key]: value, updatedAt: new Date().toISOString() })) }
  function save() {
    const next = [...profiles.filter(item => item.id !== profile.id), profile]
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); setProfiles(next); setActiveId(profile.id); setNotice('Skill profile इस ब्राउज़र में सेव हुआ।') }
    catch { setNotice('सेव नहीं हुआ। ब्राउज़र स्टोरेज उपलब्धता जाँचें।') }
  }
  function createNew() { const next = blankProfile(); setProfile(next); setActiveId(next.id); setNotice('नया Skill profile तैयार है।') }
  function exportSkill() {
    const payload = { format: 'desi-ai-skill-package', version: 1, exportedAt: new Date().toISOString(), profile, transferPrompt }
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a'); a.href = url; a.download = 'desi-ai-skill-package.json'; a.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice('Skill Package JSON तैयार हुआ। इसे दूसरी AI में उपलब्ध import/prompt सुविधा से इस्तेमाल करें।')
  }
  async function copyPrompt() {
    try { await navigator.clipboard.writeText(transferPrompt); setNotice('AI-to-AI Skill Transfer Prompt कॉपी हुआ।') }
    catch { setNotice('कॉपी नहीं हुआ। Clipboard अनुमति जाँचें।') }
  }
  async function importSkill(file?: File) {
    if (!file) return
    try {
      const raw = JSON.parse(await file.text()) as { profile?: SkillProfile }
      const p = raw.profile
      if (!p || typeof p.name !== 'string' || typeof p.character !== 'string' || typeof p.voice !== 'string' || typeof p.delivery !== 'string' || typeof p.movement !== 'string' || typeof p.expressions !== 'string' || typeof p.dialogueRules !== 'string' || typeof p.continuity !== 'string') throw new Error('अमान्य Skill Package')
      const imported = { ...blankProfile(), ...p, id: crypto.randomUUID(), updatedAt: new Date().toISOString() }
      setProfile(imported); setActiveId(imported.id); setNotice('Skill import हुआ। सेव करने से पहले उसकी सामग्री जाँचें।')
    } catch { setNotice('यह मान्य DESI AI Skill Package नहीं है।') }
  }

  return <section className="content-panel wide-panel">
    <p className="eyebrow">AI SKILL TRANSFER · CHARACTER ACTING</p>
    <h2>AI Skill Transfer Studio</h2>
    <p>एक AI या मौजूदा निर्देशों से स्किल पैकेज बनाएँ, दूसरी AI के लिए अनुकूलित निर्देश तैयार करें और टेस्ट करें। यह prompt/package transfer है—दूसरे AI मॉडल को अपने-आप स्थायी रूप से train या install नहीं करता।</p>
    <div className="button-row">
      <label>सेव Skill चुनें<select value={activeId} onChange={e=>{const p=profiles.find(item=>item.id===e.target.value);if(p){setProfile(p);setActiveId(p.id)}}}><option value="">वर्तमान ड्राफ्ट</option>{profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      <button className="secondary-button" type="button" onClick={createNew}>+ नया Skill</button>
      <label className="secondary-button file-button">Skill JSON इम्पोर्ट<input type="file" accept="application/json,.json" onChange={e=>importSkill(e.target.files?.[0])}/></label>
    </div>
    <label>Skill का नाम<input value={profile.name} onChange={e=>update('name',e.target.value)}/></label>
    <div className="form-grid">
      <label>किरदार / स्किल पहचान<input value={profile.character} onChange={e=>update('character',e.target.value)}/></label>
      <label>Source AI<input value={profile.sourceAI} onChange={e=>update('sourceAI',e.target.value)}/></label>
      <label>Target AI<input value={profile.targetAI} onChange={e=>update('targetAI',e.target.value)}/></label>
    </div>
    <div className="section-heading"><h3>Character Behaviour & Voice Skill</h3><span className="muted-label">Voice · Movement · Acting</span></div>
    <label>बोलने की भाषा और आवाज़<textarea rows={3} value={profile.voice} onChange={e=>update('voice',e.target.value)}/></label>
    <label>Voice delivery / चिल्लाने और जोर देने का तरीका<textarea rows={4} value={profile.delivery} onChange={e=>update('delivery',e.target.value)}/></label>
    <label>चलने का तरीका और Body Language<textarea rows={4} value={profile.movement} onChange={e=>update('movement',e.target.value)}/></label>
    <label>चेहरे के हावभाव और Acting<textarea rows={3} value={profile.expressions} onChange={e=>update('expressions',e.target.value)}/></label>
    <label>Dialogue timing और बोलने के नियम<textarea rows={3} value={profile.dialogueRules} onChange={e=>update('dialogueRules',e.target.value)}/></label>
    <label>Character continuity / पहचान लॉक<textarea rows={3} value={profile.continuity} onChange={e=>update('continuity',e.target.value)}/></label>
    <div className="button-row">
      <button className="primary-button" type="button" onClick={save}>Skill सेव करें</button>
      <button className="secondary-button" type="button" onClick={copyPrompt}>दूसरी AI को सिखाने वाला Prompt कॉपी करें</button>
      <button className="secondary-button" type="button" onClick={exportSkill}>Skill Package JSON एक्सपोर्ट</button>
    </div>
    {notice && <p className="validation-ok" role="status">{notice}</p>}
    <div className="scene-editor"><strong>Transfer Preview</strong><p>इस पैकेज में voice identity, delivery, walking, body language, expressions, dialogue timing और continuity rules शामिल होंगे। Target AI को पहले test scene से जाँचना होगा।</p><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',fontSize:11,lineHeight:1.6,color:'var(--muted)'}}>{transferPrompt}</pre></div>
  </section>
}
