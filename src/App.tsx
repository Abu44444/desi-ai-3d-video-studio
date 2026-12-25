import { useEffect, useMemo, useState } from 'react'
import { PROJECT_RULES, validateProductionParts, type ProductionPart } from './domain/projectRules'
import { deleteProject, exportBackup, getAsset, importBackup, listProjects, saveAsset, saveProject, type StudioProject } from './domain/storage'
import './styles.css'

type Section = 'overview' | 'projects' | 'characters' | 'workflow' | 'settings'
const navigation: { id: Section; label: string; symbol: string }[] = [
  { id: 'overview', label: 'होम', symbol: '⌂' }, { id: 'projects', label: 'प्रोजेक्ट', symbol: '▣' },
  { id: 'characters', label: 'कैरेक्टर', symbol: '◉' }, { id: 'workflow', label: 'वर्कफ़्लो', symbol: '⇢' },
  { id: 'settings', label: 'सेटिंग', symbol: '⚙' },
]
const statusLabels = { planning: 'योजना', production: 'प्रोडक्शन', review: 'रिव्यू', complete: 'पूरा' } as const
const newId = () => crypto.randomUUID()

function App() {
  const [section, setSection] = useState<Section>('overview')
  const [projects, setProjects] = useState<StudioProject[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [episode, setEpisode] = useState('एपिसोड 1')
  const [notes, setNotes] = useState('')
  const [status, setStatus] = useState<StudioProject['status']>('planning')
  const [parts, setParts] = useState<ProductionPart[]>([])
  const [message, setMessage] = useState('')
  const [characterImage, setCharacterImage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const refresh = async () => setProjects((await listProjects()).sort((a,b) => b.updatedAt.localeCompare(a.updatedAt)))
  useEffect(() => { refresh().catch(error => setMessage(error.message)); getAsset('CH-001-sheet').then(async asset => { if (asset) setCharacterImage(URL.createObjectURL(asset.blob)) }).catch(() => undefined) }, [])
  const activeProject = projects.find(project => project.id === selected) ?? null
  const validation = useMemo(() => validateProductionParts(parts), [parts])

  function blankProject() {
    setSelected(null); setTitle(''); setEpisode('एपिसोड 1'); setNotes(''); setStatus('planning')
    setParts(Array.from({length:6},(_,i)=>({id:newId(),sequenceNumber:i+1,durationSeconds:8})))
    setSection('projects')
  }
  function editProject(project: StudioProject) {
    setSelected(project.id); setTitle(project.title); setEpisode(project.episode); setNotes(project.notes)
    setStatus(project.status); setParts(project.parts); setSection('projects')
  }
  async function handleSave() {
    if (!title.trim()) { setMessage('पहले प्रोजेक्ट का नाम लिखें।'); return }
    const project: StudioProject = { id: selected ?? newId(), title: title.trim(), episode, notes, status, parts, updatedAt: new Date().toISOString() }
    try { await saveProject(project); await refresh(); setSelected(project.id); setMessage('प्रोजेक्ट इस डिवाइस में सेव हो गया।') }
    catch (error) { setMessage(error instanceof Error ? error.message : 'सेव नहीं हो सका।') }
  }
  async function handleDelete(id: string) {
    if (!window.confirm('क्या यह प्रोजेक्ट और उसका स्थानीय रिकॉर्ड हटाना है?')) return
    await deleteProject(id); if (selected === id) blankProject(); await refresh(); setMessage('प्रोजेक्ट हटा दिया गया।')
  }
  async function handleExport() {
    setBusy(true)
    try { const blob = await exportBackup(); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href=url; anchor.download='desi-studio-backup.json'; anchor.click(); URL.revokeObjectURL(url); setMessage('बैकअप फ़ाइल तैयार है।') }
    catch (error) { setMessage(error instanceof Error ? error.message : 'बैकअप नहीं बन सका।') }
    finally { setBusy(false) }
  }
  async function handleImport(file?: File) {
    if (!file) return
    setBusy(true)
    try { await importBackup(file); await refresh(); setMessage('बैकअप इम्पोर्ट हो गया। मौजूदा समान ID वाले रिकॉर्ड अपडेट हुए हैं।') }
    catch (error) { setMessage(error instanceof Error ? error.message : 'इम्पोर्ट विफल हुआ।') }
    finally { setBusy(false) }
  }
  async function handleCharacterUpload(file?: File) {
    if (!file) return
    if (!file.type.startsWith('image/')) { setMessage('कृपया इमेज फ़ाइल चुनें।'); return }
    await saveAsset({id:'CH-001-sheet',name:file.name,type:file.type,blob:file,updatedAt:new Date().toISOString()})
    setCharacterImage(URL.createObjectURL(file)); setMessage('कैरेक्टर शीट इस डिवाइस पर सेव हुई। GitHub पर अपलोड नहीं हुई।')
  }
  function updatePart(id: string, duration: number) { setParts(current => current.map(part => part.id === id ? {...part,durationSeconds:duration} : part)) }

  return <div className="studio-shell">
    <aside className="sidebar"><a className="brand" href="#home" onClick={() => setSection('overview')}><span className="brand-mark">DS</span><span><strong>Desi Studio</strong><small>AI 3D Video Workspace</small></span></a>
      <nav aria-label="मुख्य नेविगेशन">{navigation.map(item => <button className={section===item.id?'nav-item active':'nav-item'} key={item.id} onClick={()=>setSection(item.id)} type="button"><span className="nav-symbol" aria-hidden="true">{item.symbol}</span>{item.label}</button>)}</nav>
      <div className="sidebar-note"><span className="status-dot"/> लोकल-फर्स्ट स्टूडियो<small>डेटा इसी ब्राउज़र में सेव होता है</small></div>
    </aside>
    <main className="main-area"><header className="topbar"><div><p className="eyebrow">DESI AI 3D VIDEO STUDIO</p><h1>{navigation.find(item=>item.id===section)?.label}</h1></div><span className="phase-chip">MVP · LOCAL</span></header>
      {message && <div className="toast" role="status">{message}<button onClick={()=>setMessage('')} aria-label="बंद करें">×</button></div>}
      {section==='overview' && <><section className="welcome-panel"><div><span className="kicker">आपका क्रिएटिव कंट्रोल रूम</span><h2>गट्टू चाचा की अगली कहानी शुरू करें।</h2><p>प्रोजेक्ट बनाएँ, पार्ट की अवधि तय करें और अपने काम का बैकअप रखें।</p><button className="primary-button" onClick={blankProject} type="button">नया प्रोजेक्ट बनाएँ →</button></div><div className="mascot-card"><span className="mascot-eyebrow">OFFICIAL CHARACTER</span>{characterImage?<img className="mascot-photo" src={characterImage} alt="गट्टू चाचा की सेव की गई कैरेक्टर शीट"/>:<div className="mascot-face">☺</div>}<strong>गट्टू चाचा</strong><small>CH-001 · Character locked</small></div></section>
        <section className="section-heading"><div><p className="eyebrow">WORKSPACE</p><h2>आपके प्रोजेक्ट</h2></div><button className="text-button" onClick={()=>setSection('projects')}>सभी देखें</button></section>
        <div className="rule-grid"><RuleCard value={String(projects.length)} label="सेव प्रोजेक्ट"/><RuleCard value="45–60 sec" label="वीडियो अवधि"/><RuleCard value="≤ 6" label="प्रोडक्शन पार्ट"/><RuleCard value="9:16" label="वर्टिकल फ्रेम"/></div>
        <div className="project-list">{projects.slice(0,3).map(project=><ProjectCard key={project.id} project={project} onEdit={editProject} onDelete={handleDelete}/>)}</div>
      </>}
      {section==='projects' && <section className="content-panel wide-panel"><div className="panel-heading"><div><p className="eyebrow">PROJECT WORKSPACE</p><h2>{selected?'प्रोजेक्ट एडिट करें':'नया प्रोजेक्ट'}</h2></div><button className="secondary-button" onClick={blankProject}>+ नया</button></div>
        <label>प्रोजेक्ट का नाम<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="जैसे: गट्टू चाचा की मोहल्ला कॉमेडी"/></label>
        <div className="form-grid"><label>एपिसोड<input value={episode} onChange={e=>setEpisode(e.target.value)} /></label><label>स्थिति<select value={status} onChange={e=>setStatus(e.target.value as StudioProject['status'])}>{Object.entries(statusLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label></div>
        <label>कहानी / नोट्स<textarea rows={4} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="कहानी, संवाद, लोकेशन और जरूरी नोट्स..."/></label>
        <div className="section-heading"><div><p className="eyebrow">PRODUCTION PARTS</p><h3>वीडियो पार्ट प्लान</h3></div><span className="muted-label">{parts.length} पार्ट · {validation.totalDurationSeconds} सेकंड</span></div>
        <div className="parts-list">{parts.map(part=><div className="part-row" key={part.id}><strong>पार्ट {part.sequenceNumber}</strong><input aria-label={'पार्ट '+part.sequenceNumber+' अवधि'} type="number" min="1" max="10" value={part.durationSeconds} onChange={e=>updatePart(part.id,Number(e.target.value))}/><span>सेकंड</span></div>)}</div>
        {validation.errors.length>0 && <ul className="validation-errors">{validation.errors.map(error=><li key={error}>{error}</li>)}</ul>}
        {validation.valid && parts.length>0 && <p className="validation-ok">पार्ट प्लान प्रोजेक्ट नियमों के अनुसार है।</p>}
        <div className="button-row"><button className="primary-button" onClick={handleSave}>प्रोजेक्ट सेव करें</button><button className="secondary-button" onClick={()=>setParts(Array.from({length:6},(_,i)=>({id:newId(),sequenceNumber:i+1,durationSeconds:8})))}>6 × 8 सेकंड सेट करें</button></div>
        <div className="section-heading"><div><p className="eyebrow">SAVED PROJECTS</p><h3>सेव किए गए प्रोजेक्ट</h3></div></div>
        <div className="project-list">{projects.map(project=><ProjectCard key={project.id} project={project} onEdit={editProject} onDelete={handleDelete}/>)}</div>
      </section>}
      {section==='characters' && <section className="content-panel"><p className="eyebrow">CHARACTER REGISTRY</p><h2>गट्टू चाचा <span className="locked-pill">LOCKED</span></h2><p>Character ID: <strong>CH-001</strong></p><p>स्वीकृत कैरेक्टर शीट ही अंतिम विज़ुअल रेफरेंस है। बिना अनुमति डिज़ाइन नहीं बदलेगा।</p>{characterImage&&<img className="character-sheet-preview" src={characterImage} alt="गट्टू चाचा की कैरेक्टर शीट"/>}<label className="upload-label">स्वीकृत कैरेक्टर शीट इम्पोर्ट करें<input type="file" accept="image/*" onChange={e=>handleCharacterUpload(e.target.files?.[0])}/></label><p className="small-warning">इमेज केवल इस डिवाइस के IndexedDB में सेव होती है; इसे सार्वजनिक GitHub पर अपलोड नहीं किया जाता।</p><div className="character-facts"><span>सरसों रंग का कुर्ता</span><span>सफेद धोती</span><span>सफेद दाढ़ी और घुमावदार मूँछ</span><span>कंधे पर सफेद गमछा</span></div></section>}
      {section==='workflow' && <section className="content-panel"><p className="eyebrow">ENGINE-AGNOSTIC WORKFLOW</p><h2>प्रोडक्शन वर्कफ़्लो</h2><p>किसी भी AI टूल या मैन्युअल प्रक्रिया का उपयोग करें। Gemini या Google Flow के लिए कोई तय बँटवारा नहीं है।</p><ol className="workflow-list"><li><strong>कहानी और स्क्रिप्ट</strong><span>हुक, दृश्य, संवाद और पंचलाइन तय करें।</span></li><li><strong>स्टोरीबोर्ड</strong><span>हर पार्ट के आरंभ/अंत फ्रेम और कैमरा निरंतरता दर्ज करें।</span></li><li><strong>प्रॉम्प्ट और जनरेशन</strong><span>चुने हुए टूल से क्लिप बनाएँ; टूल बदलना स्वीकार्य है।</span></li><li><strong>कंटिन्यूटी और QC</strong><span>कैरेक्टर, आवाज़, बैकग्राउंड, प्रॉप्स और ऑडियो जाँचें।</span></li><li><strong>एडिट और एक्सपोर्ट</strong><span>45–60 सेकंड, 9:16 और सभी स्वीकृत नियम जाँचें।</span></li></ol><p className="small-warning">यह चेकलिस्ट है; ऐप अभी वीडियो जनरेशन, ऑटोमेटिक कंटिन्यूटी डिटेक्शन या वीडियो एडिटिंग नहीं करता।</p></section>}
      {section==='settings' && <section className="content-panel"><p className="eyebrow">LOCAL DATA & BACKUP</p><h2>सेटिंग और बैकअप</h2><p>आपके प्रोजेक्ट और कैरेक्टर इमेज इस ब्राउज़र के IndexedDB में सेव होते हैं। सर्वर पर अपलोड नहीं होते।</p><div className="button-row"><button className="primary-button" disabled={busy} onClick={handleExport}>JSON बैकअप डाउनलोड करें</button><label className="secondary-button file-button">बैकअप इम्पोर्ट करें<input type="file" accept="application/json,.json" onChange={e=>handleImport(e.target.files?.[0])}/></label></div><p className="small-warning">बैकअप में प्रोजेक्ट डेटा और कैरेक्टर इमेज शामिल हैं। इम्पोर्ट समान ID वाले रिकॉर्ड को अपडेट कर सकता है। नियमित बैकअप रखें; ब्राउज़र डेटा साफ़ करने पर लोकल रिकॉर्ड मिट सकते हैं।</p></section>}
    </main></div>
}
function RuleCard({value,label}:{value:string;label:string}){return <article className="rule-card"><strong>{value}</strong><span>{label}</span></article>}
function ProjectCard({project,onEdit,onDelete}:{project:StudioProject;onEdit:(project:StudioProject)=>void;onDelete:(id:string)=>void}){return <article className="project-card"><div><strong>{project.title}</strong><span>{project.episode} · {statusLabels[project.status]} · {project.parts.length} पार्ट</span></div><div className="button-row"><button className="secondary-button" onClick={()=>onEdit(project)}>खोलें</button><button className="danger-button" onClick={()=>onDelete(project.id)}>हटाएँ</button></div></article>}
export default App
