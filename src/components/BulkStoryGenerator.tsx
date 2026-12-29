import { useState } from 'react'
import { generateBulkStoryDrafts } from '../domain/storyAssistant'
import { saveStory, type StudioProject } from '../domain/storage'

type Props = { project?: StudioProject; onSaved: () => Promise<void>; onMessage: (message:string) => void }
export function BulkStoryGenerator({project,onSaved,onMessage}:Props) {
  const [idea,setIdea] = useState('')
  const [count,setCount] = useState<5|10>(5)
  const [drafts,setDrafts] = useState<ReturnType<typeof generateBulkStoryDrafts>>([])
  const [busy,setBusy] = useState(false)
  async function generate() {
    try { setDrafts(generateBulkStoryDrafts(idea,project?.id??'',project?.parts??[],count)); onMessage('ऑफलाइन स्टोरी ड्राफ्ट तैयार हैं। ये template-based drafts हैं, AI-generated नहीं।') }
    catch(error) { onMessage(error instanceof Error?error.message:'ड्राफ्ट तैयार नहीं हुए।') }
  }
  async function saveAll() {
    if(!drafts.length)return
    setBusy(true)
    try { for(const draft of drafts) await saveStory(draft); await onSaved(); setDrafts([]); setIdea(''); onMessage(drafts.length+' कहानी ड्राफ्ट लोकल डिवाइस पर सेव हुए।') }
    catch(error) { onMessage(error instanceof Error?error.message:'कहानियाँ सेव नहीं हुईं।') }
    finally { setBusy(false) }
  }
  return <section className="bulk-story-panel">
    <div className="section-heading"><div><p className="eyebrow">BULK STORY STARTER</p><h3>एक आइडिया से 5 या 10 कहानी ड्राफ्ट</h3></div></div>
    {!project?<p className="small-warning">पहले ऊपर कहानी के लिए प्रोजेक्ट चुनें।</p>:<>
      <label>मुख्य आइडिया<textarea rows={3} value={idea} onChange={event=>setIdea(event.target.value)} placeholder="जैसे: गट्टू चाचा की वजह से मोहल्ले में एक मजेदार गलतफहमी हो जाती है…"/></label>
      <label>कितने ड्राफ्ट?<select value={count} onChange={event=>setCount(Number(event.target.value) as 5|10)}><option value={5}>5 कहानियाँ</option><option value={10}>10 कहानियाँ</option></select></label>
      <div className="button-row"><button className="primary-button" type="button" disabled={!idea.trim()} onClick={generate}>ड्राफ्ट तैयार करें</button>{drafts.length>0&&<button className="secondary-button" type="button" disabled={busy} onClick={()=>void saveAll()}>{busy?'सेव हो रहा है…':drafts.length+' ड्राफ्ट सेव करें'}</button>}</div>
      {drafts.length>0&&<div className="project-list">{drafts.map(draft=><article className="scene-editor" key={draft.id}><strong>{draft.title}</strong><p>{draft.logline}</p><p><b>हुक:</b> {draft.hook}</p><p><b>पंचलाइन:</b> {draft.punchline}</p><p className="muted-label">{draft.scenes.length} सीन · 9:16 · No BGM</p></article>)}</div>}
      <p className="small-warning">सीमा: यह पहला ऑफलाइन template-based starter है। वास्तविक AI से हर बार नई, गहराई वाली कहानियाँ बनाने के लिए सुरक्षित AI provider integration अभी बाकी है।</p>
    </>}
  </section>
}
