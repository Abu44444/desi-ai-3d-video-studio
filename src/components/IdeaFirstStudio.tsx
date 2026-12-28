import { useEffect, useRef, useState } from 'react'
import { createIdeaStoryDraft, LOCKED_GATTU_CHARACTER, nextCharacterId, type DraftCharacter } from '../domain/ideaFirstStory'
import { validateStory, type StoryDocument, type StoryScene } from '../domain/storyboard'
import { listStories, saveStory, type StudioProject } from '../domain/storage'

type Props = { projects: StudioProject[]; onSaved: () => Promise<void> }
const makeId = () => crypto.randomUUID()

export default function IdeaFirstStudio({ projects, onSaved }: Props) {
  const [idea, setIdea] = useState('')
  const [projectId, setProjectId] = useState(projects[0]?.id ?? '')
  const [storyId, setStoryId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [logline, setLogline] = useState('')
  const [hook, setHook] = useState('')
  const [synopsis, setSynopsis] = useState('')
  const [script, setScript] = useState('')
  const [punchline, setPunchline] = useState('')
  const [scenes, setScenes] = useState<StoryScene[]>([])
  const [characters, setCharacters] = useState<DraftCharacter[]>([])
  const [approved, setApproved] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const restored = useRef(false)
  const draftKey = 'desi-studio:idea-first-draft:v1'
  const projectsRef = useRef(projects)
  const onSavedRef = useRef(onSaved)
  projectsRef.current = projects
  onSavedRef.current = onSaved

  useEffect(() => {
    if (restored.current || projects.length === 0) return
    restored.current = true
    let cancelled = false

    async function restoreDraft() {
      let candidate: Partial<StoryDocument> & { projectId?: string } | null = null
      try {
        const raw = localStorage.getItem(draftKey)
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<StoryDocument> & { projectId?: string }
          if (parsed.projectId && projects.some(project => project.id === parsed.projectId) && parsed.title && Array.isArray(parsed.scenes)) candidate = parsed
        }
      } catch { /* Fall back to IndexedDB below. */ }

      if (!candidate) {
        try {
          const stored = await listStories()
          candidate = stored
            .filter(story => story.approvalStatus !== 'approved' && projects.some(project => project.id === story.projectId))
            .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))[0] ?? null
        } catch { /* Existing stories remain untouched if IndexedDB is unavailable. */ }
      }
      if (cancelled || !candidate?.projectId || !candidate.title || !Array.isArray(candidate.scenes)) return

      const restoredCharacters = Array.isArray(candidate.characters)
        ? candidate.characters.map(character => character.id === 'CH-001' ? { ...character, ...LOCKED_GATTU_CHARACTER } : character.id === 'SUP-001' ? { ...character, id: 'CH-002' } : character)
        : []
      setProjectId(candidate.projectId)
      setStoryId(candidate.id ?? null)
      setIdea(candidate.idea ?? '')
      setTitle(candidate.title)
      setLogline(candidate.logline ?? '')
      setHook(candidate.hook ?? '')
      setSynopsis(candidate.synopsis ?? '')
      setScript(candidate.script ?? '')
      setPunchline(candidate.punchline ?? '')
      setScenes(candidate.scenes)
      setCharacters(restoredCharacters)
      setApproved(candidate.approvalStatus === 'approved')
      setMessage('Previous draft restored from this browser.')
    }

    void restoreDraft()
    return () => { cancelled = true }
  }, [projects])

  useEffect(() => {
    if (!title || !projectId || scenes.length === 0) return
    const project = projectsRef.current.find(item => item.id === projectId)
    if (!project) return
    const record: StoryDocument = {
      id: storyId ?? makeId(), projectId, title: title.trim(), logline, hook, synopsis, script, punchline,
      aspectRatio: '9:16', parts: project.parts, scenes, updatedAt: new Date().toISOString(),
      idea: idea.trim(), characters, approvalStatus: approved ? 'approved' : 'draft',
    }
    try { localStorage.setItem(draftKey, JSON.stringify(record)) } catch { setMessage('Auto-save browser storage में उपलब्ध नहीं है; Draft सेव करें दबाएँ।'); return }
    const timer = window.setTimeout(async () => {
      const validation = validateStory(record)
      if (!validation.valid) return
      try {
        await saveStory(record)
        setStoryId(record.id)
        await onSavedRef.current()
        setMessage('ड्राफ्ट अपने-आप सेव हो गया।')
      } catch { setMessage('Auto-save नहीं हो पाया। Draft सेव करें दबाकर दोबारा कोशिश करें।') }
    }, 700)
    return () => window.clearTimeout(timer)
  }, [idea, projectId, title, logline, hook, synopsis, script, punchline, scenes, characters, approved, storyId])

  function generateDraft() {
    try {
      const project = projects.find(item => item.id === projectId)
      if (!project) { setMessage('पहले एक सेव प्रोजेक्ट चुनें।'); return }
      const draft = createIdeaStoryDraft(idea, project.title)
      setStoryId(null); setTitle(draft.title); setLogline(draft.logline); setHook(draft.hook)
      setSynopsis(draft.synopsis); setScript(draft.script); setPunchline(draft.punchline)
      setScenes(draft.scenes); setCharacters(draft.characters); setApproved(false)
      setMessage('लोकल starter draft तैयार है। यह वास्तविक AI generation नहीं है; AI provider अभी कनेक्ट नहीं है। सभी हिस्से एडिट किए जा सकते हैं।')
    } catch (error) { setMessage(error instanceof Error ? error.message : 'ड्राफ्ट नहीं बन पाया।') }
  }

  function addCharacter() {
    if (characters.length >= 20) { setMessage('एक कहानी में अधिकतम 20 कैरेक्टर रख सकते हैं।'); return }
    const id = nextCharacterId(characters)
    setCharacters(rows => [...rows, { id, name: 'नया कैरेक्टर', role: 'सहायक किरदार', appearance: 'दिखावट और कपड़े तय करें।', voice: 'आवाज़ और बोलने का अंदाज़ तय करें।', referenceStatus: 'needs-review', approved: false }])
    setApproved(false)
    setMessage(id + ' जोड़ा गया। नाम, भूमिका, दिखावट और आवाज़ की जानकारी भरें।')
  }
  function updateCharacter(id: string, key: keyof DraftCharacter, value: string | boolean) {
    if (id === 'CH-001') return
    setCharacters(rows => rows.map(item => item.id === id ? { ...item, [key]: value } as DraftCharacter : item))
    setApproved(false)
  }
  function updateScene(id: string, key: keyof StoryScene, value: string) {
    setScenes(rows => rows.map(item => item.id === id ? { ...item, [key]: value } : item))
    setApproved(false)
  }
  async function saveDraft(approve: boolean) {
    const project = projects.find(item => item.id === projectId)
    if (!project) { setMessage('कहानी के लिए सेव प्रोजेक्ट चुनें।'); return }
    if (approve && characters.some(item => !item.approved)) { setMessage('पहले हर कैरेक्टर को review करके approve करें।'); return }
    const record: StoryDocument = {
      id: storyId ?? makeId(), projectId, title: title.trim(), logline, hook, synopsis, script, punchline,
      aspectRatio: '9:16', parts: project.parts, scenes, updatedAt: new Date().toISOString(),
      idea: idea.trim(), characters, approvalStatus: approve ? 'approved' : 'draft',
    }
    const validation = validateStory(record)
    if (!validation.valid) { setMessage(validation.errors.join(' ')); return }
    setBusy(true)
    try {
      await saveStory(record)
      try { localStorage.setItem(draftKey, JSON.stringify(record)) } catch { /* IndexedDB remains the primary saved record. */ }
      setStoryId(record.id)
      await onSaved()
      setApproved(approve)
      setMessage(approve ? 'कहानी और सभी कैरेक्टर approve होकर सेव हो गए।' : 'कहानी का editable draft सेव हो गया।')
    } catch (error) { setMessage(error instanceof Error ? error.message : 'कहानी सेव नहीं हुई।') }
    finally { setBusy(false) }
  }

  return <section className="content-panel wide-panel idea-first-panel">
    <div className="panel-heading"><div><p className="eyebrow">IDEA → STORY → CHARACTER REVIEW</p><h2>एक आइडिया से कहानी बनाएँ</h2></div><span className="muted-label">पहला चरण</span></div>
    <p>सिर्फ अपना आइडिया लिखें। ऐप अभी offline starter draft बनाता है; वास्तविक AI कहानी बनाने के लिए provider connection अगला चरण है।</p>
    {projects.length === 0 ? <p className="small-warning">पहले Projects में एक प्रोजेक्ट सेव करें।</p> : <>
      <label>किस प्रोजेक्ट के लिए?<select value={projectId} onChange={event => setProjectId(event.target.value)}>{projects.map(project => <option key={project.id} value={project.id}>{project.title} · {project.episode}</option>)}</select></label>
      <label>तुम्हारा कहानी आइडिया<textarea rows={3} value={idea} onChange={event => setIdea(event.target.value)} placeholder="जैसे: गट्टू चाचा मोहल्ले में मुफ्त सलाह से परेशान होकर सलाह केंद्र खोलते हैं…"/></label>
      <div className="button-row"><button className="primary-button" onClick={generateDraft} disabled={!idea.trim()}>कहानी का ड्राफ्ट बनाएँ</button><span className="small-warning">कोई API call या paid generation नहीं।</span></div>
      {title && <>
        <div className="section-heading"><div><p className="eyebrow">EDITABLE STORY PACKAGE</p><h3>कहानी और स्क्रिप्ट</h3></div><span className="muted-label">{approved ? 'APPROVED' : 'DRAFT'}</span></div>
        <label>कहानी का शीर्षक<input value={title} onChange={event => {setTitle(event.target.value);setApproved(false)}}/></label>
        <label>एक लाइन में कहानी<input value={logline} onChange={event => {setLogline(event.target.value);setApproved(false)}}/></label>
        <label>शुरुआती हुक<input value={hook} onChange={event => {setHook(event.target.value);setApproved(false)}}/></label>
        <label>कहानी का सार<textarea rows={4} value={synopsis} onChange={event => {setSynopsis(event.target.value);setApproved(false)}}/></label>
        <label>पूरी स्क्रिप्ट और संवाद<textarea rows={12} value={script} onChange={event => {setScript(event.target.value);setApproved(false)}}/></label>
        <label>अंतिम पंचलाइन<input value={punchline} onChange={event => {setPunchline(event.target.value);setApproved(false)}}/></label>
        <div className="section-heading"><div><p className="eyebrow">CHARACTER REVIEW</p><h3>कैरेक्टर सूची और मंज़ूरी</h3></div><button className="secondary-button" type="button" onClick={addCharacter} disabled={characters.length >= 20}>+ नया कैरेक्टर जोड़ें</button></div>
        {characters.map(character => <article className="scene-editor character-review-card" key={character.id}>
          <div className="character-identity"><div><span className="character-field-label">कैरेक्टर का नाम</span><strong className="character-name">{character.name}</strong></div><div><span className="character-field-label">कैरेक्टर ID</span><strong className="character-id">{character.id}</strong></div><span className="muted-label">{character.referenceStatus === 'locked-approved' ? 'LOCKED REFERENCE' : character.approved ? 'APPROVED' : 'REVIEW REQUIRED'}</span></div>
          <label>नाम<input value={character.name} disabled={character.id === 'CH-001' || character.referenceStatus === 'locked-approved'} onChange={event => updateCharacter(character.id,'name',event.target.value)}/></label>
          <label>कहानी में भूमिका<input value={character.role} disabled={character.id === 'CH-001' || character.referenceStatus === 'locked-approved'} onChange={event => updateCharacter(character.id,'role',event.target.value)}/></label>
          <label>दिखावट / कैरेक्टर शीट निर्देश<textarea rows={3} value={character.appearance} disabled={character.id === 'CH-001' || character.referenceStatus === 'locked-approved'} onChange={event => updateCharacter(character.id,'appearance',event.target.value)}/></label>
          <label>आवाज़ और बोलने का अंदाज़<textarea rows={2} value={character.voice} disabled={character.id === 'CH-001' || character.referenceStatus === 'locked-approved'} onChange={event => updateCharacter(character.id,'voice',event.target.value)}/></label>
          <div className="character-review-actions">{character.id === 'CH-001' || character.referenceStatus === 'locked-approved' ? <p className="validation-ok">Official CH-001 character sheet, appearance, role, and voice are locked.</p> : <label className="qc-item"><input type="checkbox" checked={character.approved} onChange={event => updateCharacter(character.id,'approved',event.target.checked)}/>इस कैरेक्टर की जानकारी approve है</label>}<span className="character-edit-hint">{character.id === 'CH-001' ? 'Locked character · बदलाव की अनुमति नहीं' : 'नीचे दिए गए fields में जानकारी edit करें'}</span></div>
        </article>)}
        <div className="section-heading"><h3>दृश्य का सार</h3></div>
        {scenes.map(scene => <article className="scene-editor" key={scene.id}>
          <div className="scene-heading"><strong>दृश्य {scene.sceneNumber}</strong></div>
          <label>दृश्य शीर्षक<input value={scene.title} onChange={event => updateScene(scene.id,'title',event.target.value)}/></label>
          <label>एक्शन<textarea rows={2} value={scene.action} onChange={event => updateScene(scene.id,'action',event.target.value)}/></label>
          <label>डायलॉग<textarea rows={2} value={scene.dialogue} onChange={event => updateScene(scene.id,'dialogue',event.target.value)}/></label>
        </article>)}
        <div className="button-row"><button className="secondary-button" disabled={busy} onClick={() => saveDraft(false)}>Draft सेव करें</button><button className="primary-button" disabled={busy || characters.some(item => !item.approved)} onClick={() => saveDraft(true)}>कहानी + कैरेक्टर Approve करें</button></div>
        <p className="small-warning">अभी character sheet की image generation नहीं होती। यह चरण character descriptions और review/approval रिकॉर्ड करता है। Storyboard के बाकी technical fields अगले implementation चरण में आएँगे।</p>
      </>}
    </>}
    {message && <p className="validation-ok" role="status">{message}</p>}
  </section>
}
