import { useEffect, useMemo, useRef, useState } from 'react'
import { validateProductionParts, type ProductionPart } from './domain/projectRules'
import { createScene, validateStory, type StoryContent, type StoryDocument, type StoryScene } from './domain/storyboard'
import { appendVersion, canRedo, canUndo, createVersionHistory, currentVersion, redoVersion, undoVersion, type VersionHistory } from './domain/storyHistory'
import { deleteProject, deleteStory, exportBackup, exportProductionPackage, getAsset, importBackup, importProductionPackage, listProjects, listPrompts, listStories, saveAsset, saveProject, saveStory, savePrompt, deletePrompt, listQcRecords, saveQcRecord, listProductionPlans, saveProductionPlan, saveClipUpload, listAutomationRuns, saveAutomationRun, type QcRecord, type StudioProject } from './domain/storage'
import { PROMPT_CATEGORIES, starterPrompts, validatePrompt, type PromptCategory, type PromptTemplate } from './domain/promptLibrary'
import { QC_ITEMS, qcProgress } from './domain/continuityQc'
import { createProductionPlan, validateProductionPlan, type ProductionClip, type ProductionPlan } from './domain/videoProduction'
import { createAutomationRun, evaluateAutomation, WORKFLOW_STAGES, type AutomationRun, type AutomationContext } from './domain/automation'
import './styles.css'
import { findStoryToRestore } from './domain/storyEditor'
import { applyStudioLanguage, type StudioLanguage } from './domain/i18n'
import { parseStudioCommand } from './domain/commandRouter'
import { resolveAuditTarget } from './domain/auditTarget'
import { applySceneEditCommand, applyStoryEditCommand } from './domain/storyAssistant'
import { BulkStoryGenerator } from './components/BulkStoryGenerator'
import { AuthPanel } from './components/AuthPanel'

type Section = 'overview' | 'projects' | 'stories' | 'prompts' | 'production' | 'characters' | 'workflow' | 'automation' | 'settings'
const navigation: { id: Section; label: string; symbol: string }[] = [
  { id: 'overview', label: 'होम', symbol: '⌂' }, { id: 'projects', label: 'प्रोजेक्ट', symbol: '▣' },
  { id: 'stories', label: 'कहानी', symbol: '✎' }, { id: 'prompts', label: 'प्रॉम्प्ट', symbol: '⌘' }, { id: 'production', label: 'वीडियो', symbol: '▶' }, { id: 'characters', label: 'कैरेक्टर', symbol: '◉' }, { id: 'workflow', label: 'वर्कफ़्लो', symbol: '⇢' },
  { id: 'automation', label: 'ऑटोमेशन', symbol: '⟳' }, { id: 'settings', label: 'सेटिंग', symbol: '⚙' },
]
const statusLabels = { planning: 'योजना', production: 'प्रोडक्शन', review: 'रिव्यू', complete: 'पूरा' } as const
const newId = () => crypto.randomUUID()

function StudioApp() {
  const [language, setLanguage] = useState<StudioLanguage>(() => {
    try { return localStorage.getItem('desi-studio:language') === 'en' ? 'en' : 'hi' } catch { return 'hi' }
  })
  useEffect(() => {
    try { localStorage.setItem('desi-studio:language', language) } catch { /* Language preference is optional. */ }
    return applyStudioLanguage(language)
  }, [language])
  const [section, setSection] = useState<Section>(() => { try { const saved = localStorage.getItem('desi-studio:last-section'); return navigation.some(item => item.id === saved) ? saved as Section : 'overview' } catch { return 'overview' } })
  const [projects, setProjects] = useState<StudioProject[]>([])
  const [stories, setStories] = useState<StoryDocument[]>([])
  const [prompts, setPrompts] = useState<PromptTemplate[]>([])
  const [promptTitle, setPromptTitle] = useState('')
  const [promptCategory, setPromptCategory] = useState<PromptCategory>('video')
  const [promptBody, setPromptBody] = useState('')
  const [promptNegative, setPromptNegative] = useState('')
  const [packageProjectId, setPackageProjectId] = useState(() => { try { return localStorage.getItem('desi-studio:last-package-project') ?? '' } catch { return '' } })
  const [qcRecords, setQcRecords] = useState<QcRecord[]>([])
  const [productionPlans, setProductionPlans] = useState<ProductionPlan[]>([])
  const [automationRuns, setAutomationRuns] = useState<AutomationRun[]>([])
  const [automationProjectId, setAutomationProjectId] = useState(() => { try { return localStorage.getItem('desi-studio:last-automation-project') ?? '' } catch { return '' } })
  const [automationStoryId, setAutomationStoryId] = useState(() => { try { return localStorage.getItem('desi-studio:last-automation-story') ?? '' } catch { return '' } })
  const [automationPrompt, setAutomationPrompt] = useState('')
  const [productionProjectId, setProductionProjectId] = useState(() => { try { return localStorage.getItem('desi-studio:last-production-project') ?? '' } catch { return '' } })
  const [activePlan, setActivePlan] = useState<ProductionPlan | null>(null)
  const [qcProjectId, setQcProjectId] = useState(() => { try { return localStorage.getItem('desi-studio:last-qc-project') ?? '' } catch { return '' } })
  const [storyId, setStoryId] = useState<string | null>(() => { try { return localStorage.getItem('desi-studio:last-story') } catch { return null } })
  const [storyTitle, setStoryTitle] = useState('')
  const [storyProjectId, setStoryProjectId] = useState('')
  const [logline, setLogline] = useState('')
  const [hook, setHook] = useState('')
  const [synopsis, setSynopsis] = useState('')
  const [script, setScript] = useState('')
  const [punchline, setPunchline] = useState('')
  const [scenes, setScenes] = useState<StoryScene[]>([])
  const [storyHistory, setStoryHistory] = useState<VersionHistory<StoryContent> | null>(null)
  const [selected, setSelected] = useState<string | null>(() => { try { return localStorage.getItem('desi-studio:last-project') } catch { return null } })
  const [title, setTitle] = useState('')
  const [episode, setEpisode] = useState('एपिसोड 1')
  const [notes, setNotes] = useState('')
  const [status, setStatus] = useState<StudioProject['status']>('planning')
  const [parts, setParts] = useState<ProductionPart[]>([])
  const [message, setMessage] = useState('')
  const [characterImage, setCharacterImage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [commandText, setCommandText] = useState('')
  const [commandBusy, setCommandBusy] = useState(false)
  const storyHydrated = useRef(false)
  const productionHydratedProjectId = useRef<string | null>(null)

  const refresh = async () => { const [projectRows, storyRows, promptRows, qcRows, productionRows, automationRows] = await Promise.all([listProjects(), listStories(), listPrompts(), listQcRecords(), listProductionPlans(), listAutomationRuns()]); const sortedProjects = projectRows.sort((a,b) => b.updatedAt.localeCompare(a.updatedAt)); setProjects(sortedProjects); setStories(storyRows.sort((a,b) => b.updatedAt.localeCompare(a.updatedAt))); setPrompts(promptRows.length ? promptRows.sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)) : starterPrompts); setQcRecords(qcRows); setProductionPlans(productionRows); setAutomationRuns(automationRows); if (section === 'projects' && selected) { const savedProject = sortedProjects.find(project => project.id === selected); if (savedProject) { setTitle(savedProject.title); setEpisode(savedProject.episode); setNotes(savedProject.notes); setStatus(savedProject.status); setParts(savedProject.parts) } else { setSelected(null) } } }
  useEffect(() => { refresh().catch(error => setMessage(error.message)); getAsset('CH-001-sheet').then(async asset => { if (asset) setCharacterImage(URL.createObjectURL(asset.blob)) }).catch(() => undefined) }, [])
  useEffect(() => { try { localStorage.setItem('desi-studio:last-section', section); if (selected) localStorage.setItem('desi-studio:last-project', selected); else localStorage.removeItem('desi-studio:last-project') } catch { /* Navigation restoration is optional when browser storage is unavailable. */ } }, [section, selected])
  useEffect(() => { try { if (automationProjectId) localStorage.setItem('desi-studio:last-automation-project', automationProjectId); else localStorage.removeItem('desi-studio:last-automation-project') } catch { /* Automation selection restoration is optional. */ } }, [automationProjectId])
  useEffect(() => { try { if (automationStoryId) localStorage.setItem('desi-studio:last-automation-story', automationStoryId); else localStorage.removeItem('desi-studio:last-automation-story') } catch { /* Automation selection restoration is optional. */ } }, [automationStoryId])
  useEffect(() => { try { if (storyId) localStorage.setItem('desi-studio:last-story', storyId); else localStorage.removeItem('desi-studio:last-story') } catch { /* Story selection restoration is optional. */ } }, [storyId])
  useEffect(() => { try { if (productionProjectId) localStorage.setItem('desi-studio:last-production-project', productionProjectId); else localStorage.removeItem('desi-studio:last-production-project') } catch { /* Production selection restoration is optional. */ } }, [productionProjectId])
  useEffect(() => { try { if (qcProjectId) localStorage.setItem('desi-studio:last-qc-project', qcProjectId); else localStorage.removeItem('desi-studio:last-qc-project') } catch { /* QC selection restoration is optional. */ } }, [qcProjectId])
  useEffect(() => { try { if (packageProjectId) localStorage.setItem('desi-studio:last-package-project', packageProjectId); else localStorage.removeItem('desi-studio:last-package-project') } catch { /* Package selection restoration is optional. */ } }, [packageProjectId])
  useEffect(() => {
    if (section !== 'stories' || storyHydrated.current) return
    const savedStory = findStoryToRestore(stories, storyId)
    if (!savedStory) return
    const content = storyContentFromDocument(savedStory)
    setStoryHistory(savedStory.versionHistory ?? createVersionHistory(content, { label: 'मौजूदा सेव कहानी' }))
    applyStoryContent(content)
    if (storyId !== savedStory.id) setStoryId(savedStory.id)
    storyHydrated.current = true
  }, [section, stories, storyId])
  useEffect(() => {
    if (!productionProjectId) { productionHydratedProjectId.current = null; setActivePlan(null); return }
    if (section !== 'production' || productionHydratedProjectId.current === productionProjectId) return
    const project = projects.find(item => item.id === productionProjectId)
    if (!project) { if (projects.length) { setProductionProjectId(''); setActivePlan(null) }; return }
    const savedPlan = productionPlans.find(plan => plan.projectId === productionProjectId)
    setActivePlan(createProductionPlan(productionProjectId, project.parts, savedPlan))
    productionHydratedProjectId.current = productionProjectId
  }, [section, productionProjectId, projects, productionPlans])
  const validation = useMemo(() => validateProductionParts(parts), [parts])

  function storyContentFromDocument(story: StoryDocument): StoryContent {
    const { versionHistory: _versionHistory, ...content } = story
    return content
  }
  function applyStoryContent(content: StoryContent) {
    setStoryId(content.id); setStoryTitle(content.title); setStoryProjectId(content.projectId)
    setLogline(content.logline); setHook(content.hook); setSynopsis(content.synopsis)
    setScript(content.script); setPunchline(content.punchline); setScenes(content.scenes)
  }
  function blankStory() {
    storyHydrated.current = true; setStoryId(null); setStoryHistory(null); setStoryTitle('')
    setStoryProjectId(selected ?? projects[0]?.id ?? ''); setLogline(''); setHook('')
    setSynopsis(''); setScript(''); setPunchline(''); setScenes([createScene(1)]); setSection('stories')
  }
  function editStory(story: StoryDocument) {
    storyHydrated.current = true
    const content = storyContentFromDocument(story)
    setStoryHistory(story.versionHistory ?? createVersionHistory(content, { label: 'मौजूदा सेव कहानी' }))
    applyStoryContent(content)
    setSection('stories')
  }
  function applyHistoryPosition(next: VersionHistory<StoryContent>) {
    const snapshot = currentVersion(next)
    if (!snapshot) return
    setStoryHistory(next)
    applyStoryContent(snapshot.value)
    setMessage('वर्जन एडिटर में लोड हुआ है। बदलाव सुरक्षित करने के लिए कहानी सेव करें।')
  }
  function handleStoryUndo() { if (storyHistory) applyHistoryPosition(undoVersion(storyHistory)) }
  function handleStoryRedo() { if (storyHistory) applyHistoryPosition(redoVersion(storyHistory)) }
  function handleStoryVersionSelect(index: number) {
    if (!storyHistory || !Number.isInteger(index) || index < 0 || index >= storyHistory.versions.length) return
    applyHistoryPosition({ ...storyHistory, currentIndex: index })
  }
  async function handleStorySave() {
    const content: StoryContent = { id: storyId ?? newId(), projectId: storyProjectId, title: storyTitle.trim(), logline, hook, synopsis, script, punchline, aspectRatio: '9:16', parts: projects.find(project => project.id === storyProjectId)?.parts ?? [], scenes, updatedAt: new Date().toISOString() }
    const check = validateStory(content)
    if (!projects.some(project => project.id === storyProjectId)) { setMessage('कहानी को किसी मौजूदा सेव प्रोजेक्ट से जोड़ें।'); return }
    if (!check.valid) { setMessage(check.errors.join(' ')); return }
    try {
      const nextHistory = storyHistory
        ? appendVersion(storyHistory, content, { label: 'सेव किया गया बदलाव', limit: 30, equals: (left, right) => JSON.stringify({ ...left, updatedAt: '' }) === JSON.stringify({ ...right, updatedAt: '' }) })
        : createVersionHistory(content, { label: 'पहला सेव वर्जन' })
      const saved: StoryDocument = { ...content, versionHistory: nextHistory }
      await saveStory(saved)
      setStoryHistory(nextHistory)
      await refresh()
      setStoryId(saved.id)
      setMessage(`कहानी सेव हुई। कुल ${nextHistory.versions.length} वर्जन सुरक्षित हैं।`)
    } catch (error) { setMessage(error instanceof Error ? error.message : 'कहानी सेव नहीं हुई।') }
  }
  function updateScene(id: string, key: keyof StoryScene, value: string) { setScenes(current => current.map(scene => scene.id === id ? { ...scene, [key]: value } : scene)) }
  async function handleStoryDelete(id: string) { if (!window.confirm('क्या यह कहानी और उसका स्टोरीबोर्ड हटाना है?')) return; await deleteStory(id); await refresh(); if (storyId === id) blankStory(); setMessage('कहानी हटा दी गई।') }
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
    if (!validation.valid) { setMessage(validation.errors.join(' ')); return }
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
  async function handleQcToggle(itemId:string,checked:boolean){if(!qcProjectId)return;const current=qcRecords.find(r=>r.projectId===qcProjectId);const record:QcRecord={id:current?.id??qcProjectId,projectId:qcProjectId,checks:{...(current?.checks??{}),[itemId]:checked},updatedAt:new Date().toISOString()};await saveQcRecord(record);setQcRecords(rows=>[...rows.filter(r=>r.projectId!==qcProjectId),record])}
  function openProduction(projectId:string) {
    const project=projects.find(p=>p.id===projectId)
    if(!project){setMessage('पहले प्रोजेक्ट चुनें।');return}
    const existing=productionPlans.find(plan=>plan.projectId===projectId)
    setProductionProjectId(projectId)
    productionHydratedProjectId.current = projectId
    setPackageProjectId(projectId)
    setActivePlan(createProductionPlan(projectId,project.parts,existing))
    setSection('production')
  }
  function updateClip(id:string,key:keyof ProductionClip,value:string) {
    setActivePlan(current=>current?({...current,clips:current.clips.map(clip=>clip.id===id?({...clip,[key]:value} as ProductionClip):clip),updatedAt:new Date().toISOString()}):current)
  }
  async function handleProductionSave() {
    const project=projects.find(p=>p.id===productionProjectId)
    if(!project||!activePlan){setMessage('Production project नहीं मिला।');return}
    const check=validateProductionPlan(activePlan,project.parts)
    if(!check.valid){setMessage(check.errors.join(' '));return}
    await saveProductionPlan({...activePlan,updatedAt:new Date().toISOString()})
    await refresh()
    setMessage('Video production plan लोकल डिवाइस पर सेव हुआ।')
  }
  async function handleClipUpload(clipId:string,file?:File) {
    if(!file||!activePlan)return
    if(!file.type.startsWith('video/')){setMessage('कृपया video file चुनें।');return}
    if(file.size>50*1024*1024){setMessage('एक clip file अधिकतम 50 MB हो सकती है।');return}
    const clip=activePlan.clips.find(item=>item.id===clipId)
    if(!clip)return
    const updatedAt=new Date().toISOString()
    const nextPlan:ProductionPlan={...activePlan,clips:activePlan.clips.map(item=>item.id===clipId?{...item,sourceFileName:file.name,status:'generated'}:item),updatedAt}
    try{
      await saveClipUpload({id:'clip-'+clip.id,name:file.name,type:file.type,blob:file,updatedAt,projectId:productionProjectId},nextPlan)
      setActivePlan(nextPlan)
      await refresh()
      setMessage('Clip file और उसका Production Plan इस डिवाइस पर साथ में सेव हो गए।')
    }catch(error){setMessage(error instanceof Error?error.message:'Clip upload सेव नहीं हो सका।')}
  }
  async function handlePromptSave() { const prompt:PromptTemplate={id:newId(),title:promptTitle.trim(),category:promptCategory,body:promptBody,negative:promptNegative,tags:[],updatedAt:new Date().toISOString()}; const check=validatePrompt(prompt); if(!check.valid){setMessage(check.errors.join(' '));return} await savePrompt(prompt);setPromptTitle('');setPromptBody('');setPromptNegative('');await refresh();setMessage('प्रॉम्प्ट लोकल लाइब्रेरी में सेव हुआ।') }
  async function handlePackageExport(){if(!packageProjectId){setMessage('पहले प्रोजेक्ट चुनें।');return}setBusy(true);try{const blob=await exportProductionPackage(packageProjectId);const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='desi-studio-production-package.zip';a.click();URL.revokeObjectURL(url);setMessage('ZIP production package तैयार है।')}catch(error){setMessage(error instanceof Error?error.message:'ZIP एक्सपोर्ट विफल।')}finally{setBusy(false)}}
  async function handlePackageImport(file?:File){if(!file)return;setBusy(true);try{const result=await importProductionPackage(file);await refresh();setMessage('ZIP इम्पोर्ट हुआ: '+result.projects+' प्रोजेक्ट, '+result.stories+' कहानियाँ, '+result.assets+' assets.')}catch(error){setMessage(error instanceof Error?error.message:'ZIP इम्पोर्ट विफल।')}finally{setBusy(false)}}
  async function handleCharacterUpload(file?: File) {
    if (!file) return
    if (!file.type.startsWith('image/')) { setMessage('कृपया इमेज फ़ाइल चुनें।'); return }
    await saveAsset({id:'CH-001-sheet',name:file.name,type:file.type,blob:file,updatedAt:new Date().toISOString()})
    setCharacterImage(URL.createObjectURL(file)); setMessage('कैरेक्टर शीट इस डिवाइस पर सेव हुई। GitHub पर अपलोड नहीं हुई।')
  }
  async function updateAutomationPromptApproval(run:AutomationRun,partId:string,approved:boolean) {
    const promptApprovals={...run.promptApprovals,[partId]:approved}
    const next={...run,promptApprovals,updatedAt:new Date().toISOString()}
    await saveAutomationRun(next);setAutomationRuns(rows=>rows.map(r=>r.id===run.id?next:r))
    setMessage(approved?'इस पार्ट का prompt review सेव हुआ।':'इस पार्ट का prompt review हटाया गया।')
  }
  async function updateAutomationChecks(run:AutomationRun,patch:Partial<NonNullable<AutomationRun['manualChecks']>>) {
    const manualChecks={audioReviewed:false,assemblyReviewed:false,finalNoBgmConfirmed:false,finalDurationSeconds:0,finalAspectRatio:'',finalResolution:'',...run.manualChecks,...patch}
    const next={...run,manualChecks,updatedAt:new Date().toISOString()}
    await saveAutomationRun(next);setAutomationRuns(rows=>rows.map(r=>r.id===run.id?next:r))
  }
  async function handleFinalExportUpload(run:AutomationRun,file?:File) {
    if(!file)return
    if(!file.type.startsWith('video/')){setMessage('Final export के लिए video file चुनें।');return}
    if(file.size>100*1024*1024){setMessage('Final video file 100 MB से बड़ी है।');return}
    const assetId='final-'+run.id
    await saveAsset({id:assetId,name:file.name,type:file.type,blob:file,updatedAt:new Date().toISOString(),projectId:run.projectId})
    const next={...run,finalExportAssetId:assetId,updatedAt:new Date().toISOString()}
    await saveAutomationRun(next);setAutomationRuns(rows=>rows.map(r=>r.id===run.id?next:r));setMessage('Final video file लोकल डिवाइस पर सेव हुई। अब metadata भरकर pipeline जाँचें।')
  }
  async function startAutomation() {
    const project=projects.find(p=>p.id===automationProjectId), story=stories.find(s=>s.id===automationStoryId)
    if(!project||!story||story.projectId!==project.id){setMessage('एक ही प्रोजेक्ट से जुड़ी सेव कहानी चुनें।');return}
    const existing=automationRuns.find(r=>r.projectId===project.id&&r.storyId===story.id)
    const run=existing??createAutomationRun(project.id,story.id)
    await saveAutomationRun(run);setAutomationRuns(rows=>[...rows.filter(r=>r.id!==run.id),run]);setMessage(existing?'मौजूदा ऑटोमेशन रन खोला गया।':'ऑटोमेशन रन बन गया और लोकल डिवाइस पर सेव हुआ।')
  }
  async function refreshAutomation(run:AutomationRun) {
    const story=stories.find(s=>s.id===run.storyId), plan=productionPlans.find(p=>p.projectId===run.projectId)
    const promptsByPart=Object.fromEntries((plan?.clips??[]).map(clip=>{const scene=story?.scenes[Math.min(clip.sequenceNumber-1,Math.max(0,(story?.scenes.length??1)-1))];return [clip.partId,[story?.title,story?.logline,scene?.title,scene?.action,scene?.dialogue,scene?.location,scene?.camera,scene?.startFrame,scene?.endFrame,scene?.continuityNotes,scene?.sfx,automationPrompt.trim()].filter(Boolean).join('\\n')]}))
    const assets=await Promise.all((plan?.clips??[]).map(clip=>getAsset('clip-'+clip.id)))
    const importedAssetIdsByPart=Object.fromEntries((plan?.clips??[]).map((clip,index)=>[clip.partId,assets[index]?'clip-'+clip.id:'']))
    const qc=qcRecords.find(r=>r.projectId===run.projectId)
    const manual=run.manualChecks??{audioReviewed:false,assemblyReviewed:false,finalNoBgmConfirmed:false,finalDurationSeconds:0,finalAspectRatio:'',finalResolution:''}
    const context:AutomationContext={story,plan,promptsByPart,promptApprovedByPart:run.promptApprovals??{},importedAssetIdsByPart,qcChecks:qc?.checks??{},audioReviewed:manual.audioReviewed,assemblyReviewed:manual.assemblyReviewed,finalNoBgmConfirmed:manual.finalNoBgmConfirmed,finalDurationSeconds:manual.finalDurationSeconds,finalAspectRatio:manual.finalAspectRatio,finalResolution:manual.finalResolution,finalExportAssetId:run.finalExportAssetId}
    const next=evaluateAutomation(run,context)
    await saveAutomationRun(next);setAutomationRuns(rows=>rows.map(r=>r.id===next.id?next:r));setMessage('पाइपलाइन की उपलब्ध जानकारी दोबारा जाँची गई।')
  }
  function downloadPromptPackage(run:AutomationRun) {
    const story=stories.find(s=>s.id===run.storyId),plan=productionPlans.find(p=>p.projectId===run.projectId)
    if(!story||!plan){setMessage('पहले कहानी और Production Timeline सेव करें।');return}
    const textContent=['DESI AI STUDIO — PROMPT HANDOFF', 'Story: '+story.title, 'Project: '+projects.find(p=>p.id===run.projectId)?.title, 'IMPORTANT: Choose any AI tool manually. This file does not submit prompts or generate videos.', ...plan.clips.map(clip=>{const scene=story.scenes[Math.min(clip.sequenceNumber-1,story.scenes.length-1)];return '\n=== PART '+clip.sequenceNumber+' ('+clip.durationSeconds+' sec) ===\nStory: '+story.title+'\nScene: '+(scene?.title??'')+'\nAction: '+(scene?.action??story.synopsis)+'\nDialogue: '+(scene?.dialogue??'')+'\nLocation: '+(scene?.location??'')+'\nCamera: '+(scene?.camera??'')+'\nStart frame: '+(scene?.startFrame??'')+'\nEnd frame: '+(scene?.endFrame??'')+'\nContinuity: '+(scene?.continuityNotes??'')+'\nSFX: '+(scene?.sfx??'No BGM')+'\nUser additions: '+automationPrompt})].join('\n')
    const url=URL.createObjectURL(new Blob([textContent],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='desi-studio-prompt-handoff.txt';a.click();URL.revokeObjectURL(url);setMessage('Prompt handoff file तैयार है। AI tool में मैन्युअली इस्तेमाल करें।')
  }
  async function handleStudioCommand() {
    if (storyId && storyProjectId) {
      const currentStory: StoryDocument = { id:storyId, projectId:storyProjectId, title:storyTitle, logline, hook, synopsis, script, punchline, aspectRatio:'9:16', parts:projects.find(item=>item.id===storyProjectId)?.parts??[], scenes, updatedAt:new Date().toISOString() }
      const edited = applyStoryEditCommand(currentStory, commandText) ?? applySceneEditCommand(currentStory, commandText)
      if (edited) {
        setStoryTitle(edited.title); setLogline(edited.logline); setHook(edited.hook); setSynopsis(edited.synopsis); setScript(edited.script); setPunchline(edited.punchline); setScenes(edited.scenes)
        setCommandText('')
        setMessage('बदलाव कहानी एडिटर में लागू हुआ है। स्थायी करने के लिए “कहानी सेव करें” दबाएँ।')
        return
      }
    }
    const command = parseStudioCommand(commandText)
    if (command.type === 'unknown') {
      setMessage('यह आदेश अभी समर्थित नहीं है। “मदद” लिखें या प्रोजेक्ट/कहानी/वीडियो खोलने को कहें।')
      return
    }
    setCommandText('')
    if (command.type === 'help') {
      setMessage('आप कह सकते हैं: “प्रोजेक्ट खोलो”, “कहानी खोलो”, “वीडियो खोलो”, “इस प्रोजेक्ट की जाँच करो” या “सीन 2 का डायलॉग बदलो: नया संवाद”।')
      return
    }
    if (command.type === 'navigate') {
      setSection(command.section)
      setMessage('खोला गया: ' + (navigation.find(item => item.id === command.section)?.label ?? command.section))
      return
    }
    setCommandBusy(true)
    try {
      const target = resolveAuditTarget({
        projects, stories,
        activeSection: section,
        selectedProjectId: selected,
        storyProjectId,
        automationProjectId,
        productionProjectId,
        activeStoryId: storyId,
        automationStoryId,
      })
      if (!target.ok) {
        if (target.reason === 'no-project') {
          setSection('projects')
          setMessage('किसी प्रोजेक्ट को चुनें या पहले प्रोजेक्ट सेव करें। गलत प्रोजेक्ट अपने-आप नहीं चुना जाएगा।')
        } else if (target.reason === 'ambiguous-project') {
          setMessage('एक से अधिक प्रोजेक्ट संदर्भ मिले हैं। पहले सही प्रोजेक्ट खोलकर फिर जाँच कमांड दें।')
        } else if (target.reason === 'no-story') {
          setSection('stories')
          setMessage('चुने हुए प्रोजेक्ट में सेव कहानी नहीं मिली। पहले कहानी सेव करें।')
        } else {
          setMessage('इस प्रोजेक्ट में एक से अधिक कहानी या विरोधी कहानी चयन मिला है। सही कहानी खोलकर फिर जाँच करें।')
        }
        return
      }
      const { project, story } = target
      const existing = automationRuns.find(item => item.projectId === project.id && item.storyId === story.id)
      const run = existing ?? createAutomationRun(project.id, story.id)
      await saveAutomationRun(run)
      setAutomationProjectId(project.id)
      setAutomationStoryId(story.id)
      setAutomationRuns(rows => [...rows.filter(item => item.id !== run.id), run])
      setSection('automation')
      await refreshAutomation(run)
      setMessage('प्रोजेक्ट पाइपलाइन जाँच पूरी हुई। यह saved records और manual QC की जाँच है; वीडियो की दृश्य गुणवत्ता या पूरे ऐप के code tests की नहीं।')
    } catch (error) {
      setMessage(error instanceof Error ? 'जाँच पूरी नहीं हुई: ' + error.message : 'प्रोजेक्ट पाइपलाइन जाँच पूरी नहीं हुई।')
    } finally {
      setCommandBusy(false)
    }
  }

  function updatePart(id: string, duration: number) { setParts(current => current.map(part => part.id === id ? {...part,durationSeconds:duration} : part)) }

  return <div className="studio-shell">
    <aside className="sidebar"><a className="brand" href="#home" onClick={() => setSection('overview')}><span className="brand-mark">DS</span><span><strong>Desi Studio</strong><small>AI 3D Video Workspace</small></span></a>
      <nav aria-label="मुख्य नेविगेशन">{navigation.map(item => <button className={section===item.id?'nav-item active':'nav-item'} key={item.id} onClick={()=>setSection(item.id)} type="button"><span className="nav-symbol" aria-hidden="true">{item.symbol}</span>{item.label}</button>)}</nav>
      <div className="sidebar-note"><span className="status-dot"/> लोकल-फर्स्ट स्टूडियो<small>डेटा इसी ब्राउज़र में सेव होता है</small></div>
    </aside>
    <main className="main-area"><header className="topbar"><div><p className="eyebrow">DESI AI 3D VIDEO STUDIO</p><h1>{navigation.find(item=>item.id===section)?.label}</h1></div><div className="topbar-actions"><label className="language-switch">भाषा / Language<select aria-label="भाषा चुनें / Choose language" value={language} onChange={e=>setLanguage(e.target.value as StudioLanguage)}><option value="hi">हिंदी</option><option value="en">English</option></select></label><span className="phase-chip">MVP · LOCAL</span></div></header>
      {message && <div className="toast" role="status">{message}<button onClick={()=>setMessage('')} aria-label="बंद करें">×</button></div>}
      <section className="command-center" aria-label="Studio command center">
        <label htmlFor="studio-command">कमांड सेंटर · सामान्य भाषा में लिखें</label>
        <div className="command-input-row">
          <input id="studio-command" value={commandText} onChange={event=>setCommandText(event.target.value)} onKeyDown={event=>{if(event.key==='Enter'&&!commandBusy){event.preventDefault();void handleStudioCommand()}}} placeholder="जैसे: कहानी खोलो / इस प्रोजेक्ट की जाँच करो" />
          <button className="primary-button" type="button" disabled={commandBusy||!commandText.trim()} onClick={()=>void handleStudioCommand()}>{commandBusy?'जाँच…':'चलाएँ'}</button>
        </div>
        <p>अभी समर्थित: सेक्शन खोलना, पाइपलाइन जाँचना और चुनी हुई कहानी के शीर्षक/हुक/स्क्रिप्ट/पंचलाइन और सीन के डायलॉग/एक्शन/लोकेशन/कैमरा में स्पष्ट कमांड से बदलाव। Bulk Story Starter ऑफलाइन templates बनाता है; असली AI generation और बाहरी टूल चलाना अभी उपलब्ध नहीं है।</p>
      </section>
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
      {section==='stories' && <section className="content-panel wide-panel"><div className="panel-heading"><div><p className="eyebrow">STORY · SCRIPT · STORYBOARD</p><h2>{storyId ? 'कहानी एडिट करें' : 'नई कहानी बनाएँ'}</h2></div><button className="secondary-button" onClick={blankStory}>+ नई कहानी</button></div>
        {projects.length===0 ? <p className="small-warning">पहले Projects सेक्शन में एक प्रोजेक्ट सेव करें। कहानी उसी प्रोजेक्ट से जुड़ती है।</p> : <>
          <div className="form-grid"><label>किस प्रोजेक्ट के लिए?<select value={storyProjectId} onChange={e=>setStoryProjectId(e.target.value)}><option value="">प्रोजेक्ट चुनें</option>{projects.map(project=><option key={project.id} value={project.id}>{project.title} · {project.episode}</option>)}</select></label><label>कहानी का शीर्षक<input value={storyTitle} onChange={e=>setStoryTitle(e.target.value)} placeholder="कहानी का नाम"/></label></div>
          <BulkStoryGenerator project={projects.find(project=>project.id===storyProjectId)} onSaved={refresh} onMessage={setMessage}/>
          <div className="version-history-panel" aria-label="कहानी वर्जन हिस्ट्री">
            <div className="section-heading"><div><p className="eyebrow">VERSION HISTORY</p><h3>कहानी के वर्जन</h3></div><span className="muted-label">{storyHistory?.versions.length ?? 0} सेव वर्जन</span></div>
            <div className="button-row">
              <button className="secondary-button" onClick={handleStoryUndo} disabled={!storyHistory || !canUndo(storyHistory)}>↶ Undo</button>
              <button className="secondary-button" onClick={handleStoryRedo} disabled={!storyHistory || !canRedo(storyHistory)}>↷ Redo</button>
              <label className="version-select-label">पुराना वर्जन खोलें<select aria-label="पुराना वर्जन खोलें" value={storyHistory?.currentIndex ?? -1} onChange={event=>handleStoryVersionSelect(Number(event.target.value))} disabled={!storyHistory || storyHistory.versions.length===0}><option value={-1} disabled>वर्जन चुनें</option>{storyHistory?.versions.map((version,index)=><option key={version.id} value={index}>V{index+1} · {new Date(version.createdAt).toLocaleString('hi-IN')}</option>)}</select></label>
            </div>
            <p className="small-warning">Undo/Redo एडिटर में बदलाव लोड करता है। उन्हें स्थायी करने के लिए “कहानी सेव करें” दबाएँ। अधिकतम 30 वर्जन रखे जाएँगे।</p>
          </div>
          <label>एक लाइन में कहानी (Logline)<input value={logline} onChange={e=>setLogline(e.target.value)} placeholder="पूरी कहानी का मूल विचार एक लाइन में"/></label>
          <label>शुरुआती हुक<input value={hook} onChange={e=>setHook(e.target.value)} placeholder="पहले 2–3 सेकंड में दर्शक क्यों रुकेंगे?"/></label>
          <label>कहानी का सार<textarea rows={3} value={synopsis} onChange={e=>setSynopsis(e.target.value)} placeholder="शुरुआत, समस्या, मोड़ और समाधान..."/></label>
          <label>स्क्रिप्ट / संवाद<textarea rows={8} value={script} onChange={e=>setScript(e.target.value)} placeholder="दृश्य के अनुसार संवाद और एक्शन लिखें..."/></label>
          <label>अंतिम पंचलाइन<input value={punchline} onChange={e=>setPunchline(e.target.value)} placeholder="याद रहने वाला आखिरी मज़ेदार संवाद"/></label>
          <div className="section-heading"><div><p className="eyebrow">SHOT-BY-SHOT BOARD</p><h3>स्टोरीबोर्ड दृश्य</h3></div><button className="secondary-button" onClick={()=>setScenes(current=>[...current,createScene(current.length+1)])} disabled={scenes.length>=30}>+ दृश्य जोड़ें</button></div>
          {scenes.map(scene=><article className="scene-editor" key={scene.id}><div className="scene-heading"><strong>दृश्य {scene.sceneNumber}</strong><button className="danger-button" onClick={()=>setScenes(current=>current.filter(item=>item.id!==scene.id).map((item,index)=>({...item,sceneNumber:index+1})))}>हटाएँ</button></div>
            <label>दृश्य का नाम<input value={scene.title} onChange={e=>updateScene(scene.id,'title',e.target.value)} placeholder="जैसे: चाचा की एंट्री"/></label>
            <div className="form-grid"><label>लोकेशन / बैकग्राउंड<input value={scene.location} onChange={e=>updateScene(scene.id,'location',e.target.value)} placeholder="मोहल्ले की गली"/></label><label>कैमरा / शॉट<input value={scene.camera} onChange={e=>updateScene(scene.id,'camera',e.target.value)} placeholder="मीडियम शॉट, स्लो पुश-इन"/></label></div>
            <label>एक्शन / दृश्य में क्या होगा?<textarea rows={2} value={scene.action} onChange={e=>updateScene(scene.id,'action',e.target.value)}/></label>
            <label>डायलॉग<textarea rows={2} value={scene.dialogue} onChange={e=>updateScene(scene.id,'dialogue',e.target.value)}/></label>
            <label>Ambience / SFX (BGM नहीं)<input value={scene.sfx} onChange={e=>updateScene(scene.id,'sfx',e.target.value)} placeholder="गली का माहौल, कदमों की आवाज़, दरवाज़ा..."/></label>
            <div className="form-grid"><label>Start Frame का विवरण<textarea rows={2} value={scene.startFrame} onChange={e=>updateScene(scene.id,'startFrame',e.target.value)} placeholder="शॉट की शुरुआत में पोज़, कैमरा और लोकेशन"/></label><label>End Frame का विवरण<textarea rows={2} value={scene.endFrame} onChange={e=>updateScene(scene.id,'endFrame',e.target.value)} placeholder="अगले शॉट से जुड़ने वाला अंतिम फ्रेम"/></label></div>
            <label>कंटिन्यूटी नोट्स<textarea rows={2} value={scene.continuityNotes} onChange={e=>updateScene(scene.id,'continuityNotes',e.target.value)} placeholder="कैरेक्टर, कपड़े, आवाज़, प्रॉप्स, दिशा और बैकग्राउंड"/></label>
          </article>)}
          <div className="button-row"><button className="primary-button" onClick={handleStorySave}>कहानी + स्क्रिप्ट + स्टोरीबोर्ड सेव करें</button><button className="secondary-button" onClick={()=>setSection('projects')}>प्रोजेक्ट पर जाएँ</button></div>
        </>}
        <div className="section-heading"><div><p className="eyebrow">SAVED STORIES</p><h3>सेव की गई कहानियाँ</h3></div></div>
        <div className="project-list">{stories.map(story=><article className="project-card" key={story.id}><div><strong>{story.title}</strong><span>{projects.find(project=>project.id===story.projectId)?.title ?? 'प्रोजेक्ट उपलब्ध नहीं'} · {story.scenes.length} दृश्य</span></div><div className="button-row"><button className="secondary-button" onClick={()=>editStory(story)}>खोलें</button><button className="danger-button" onClick={()=>handleStoryDelete(story.id)}>हटाएँ</button></div></article>)}</div>
      </section>}
      {section==='production' && <section className="content-panel wide-panel"><p className="eyebrow">VIDEO PRODUCTION & ASSEMBLY</p><h2>वीडियो प्रोडक्शन टाइमलाइन</h2><p>प्रोजेक्ट के पार्ट क्रम में clips जोड़ें, वीडियो फाइलें इम्पोर्ट करें और हर clip की continuity जानकारी दर्ज करें। सभी AI tools का चुनाव आपका रहेगा।</p><label>प्रोजेक्ट चुनें<select value={productionProjectId} onChange={e=>openProduction(e.target.value)}><option value="">प्रोजेक्ट चुनें</option>{projects.map(p=><option key={p.id} value={p.id}>{p.title} · {p.episode}</option>)}</select></label>{activePlan&&(()=>{const project=projects.find(p=>p.id===productionProjectId);const check=project?validateProductionPlan(activePlan,project.parts):{valid:false,errors:['प्रोजेक्ट नहीं मिला।'],totalDurationSeconds:0};return <><div className="rule-grid"><RuleCard value={String(activePlan.clips.length)} label="कुल क्लिप"/><RuleCard value={check.totalDurationSeconds+' sec'} label="टाइमलाइन अवधि"/><RuleCard value="9:16" label="फ्रेम अनुपात"/><RuleCard value="1080×1920" label="रिज़ॉल्यूशन"/></div><div className="section-heading"><h3>Clip Timeline</h3><span className="muted-label">क्रमवार · अधिकतम 6 clips</span></div>{activePlan.clips.map(clip=><article className="scene-editor" key={clip.id}><div className="scene-heading"><strong>Clip {clip.sequenceNumber} · {clip.durationSeconds}s</strong><span className="muted-label">{clip.status}</span></div><div className="form-grid"><label>AI टूल / एडिटर<input value={clip.toolName} onChange={e=>updateClip(clip.id,'toolName',e.target.value)} placeholder="जैसे: Google Flow / Gemini / अन्य"/></label><label>Clip status<select value={clip.status} onChange={e=>updateClip(clip.id,'status',e.target.value)}><option value="planned">Planned</option><option value="generated">Generated</option><option value="review">Review</option><option value="approved">Approved</option></select></label></div><label>वीडियो क्लिप इम्पोर्ट करें<input type="file" accept="video/*" onChange={e=>handleClipUpload(clip.id,e.target.files?.[0])}/></label><p className="small-warning">{clip.sourceFileName||'अभी कोई वीडियो फाइल इम्पोर्ट नहीं हुई।'} · प्रति clip सीमा 50 MB</p><div className="form-grid"><label>Start Frame रेफरेंस<input value={clip.startFrameRef} onChange={e=>updateClip(clip.id,'startFrameRef',e.target.value)} placeholder="फाइल नाम / reference"/></label><label>End Frame रेफरेंस<input value={clip.endFrameRef} onChange={e=>updateClip(clip.id,'endFrameRef',e.target.value)} placeholder="फाइल नाम / reference"/></label></div><label>Continuity / Edit Notes<textarea rows={2} value={clip.notes} onChange={e=>updateClip(clip.id,'notes',e.target.value)} placeholder="पिछली clip से pose, camera axis, audio और transition notes..."/></label></article>)}{check.errors.length>0&&<ul className="validation-errors">{check.errors.map(error=><li key={error}>{error}</li>)}</ul>}{check.valid&&<p className="validation-ok">Timeline नियमों के अनुसार है।</p>}<div className="button-row"><button className="primary-button" onClick={handleProductionSave}>Production Plan सेव करें</button><button className="secondary-button" onClick={()=>openProduction(productionProjectId)}>Project Parts से Timeline रीसेट करें</button><button className="secondary-button" disabled={busy} onClick={handlePackageExport}>ZIP Production Package डाउनलोड करें</button></div><p className="small-warning">यह मॉड्यूल clip files को स्थानीय रूप से व्यवस्थित करता है। अभी इसमें वास्तविक multi-track editing, transitions, audio mixing या MP4 rendering शामिल नहीं है। Final assembly के लिए बाहरी editor की आवश्यकता होगी।</p></>})()}</section>}
            {section==='prompts' && <section className="content-panel wide-panel"><p className="eyebrow">REUSABLE PROMPT LIBRARY</p><h2>प्रॉम्प्ट लाइब्रेरी</h2><p>टेम्पलेट लोकल ब्राउज़र में सेव होते हैं। किसी भी AI टूल में कॉपी करके मैन्युअली उपयोग करें।</p><label>प्रॉम्प्ट का नाम<input value={promptTitle} onChange={e=>setPromptTitle(e.target.value)} /></label><label>कैटेगरी<select value={promptCategory} onChange={e=>setPromptCategory(e.target.value as PromptCategory)}>{PROMPT_CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}</select></label><label>मुख्य प्रॉम्प्ट<textarea rows={5} value={promptBody} onChange={e=>setPromptBody(e.target.value)} /></label><label>Negative constraints<textarea rows={3} value={promptNegative} onChange={e=>setPromptNegative(e.target.value)} /></label><button className="primary-button" onClick={handlePromptSave}>प्रॉम्प्ट सेव करें</button><div className="project-list">{prompts.map(p=><article className="scene-editor" key={p.id}><strong>{p.title} · {p.category}</strong><p>{p.body}</p><p className="small-warning">{p.negative}</p><div className="button-row"><button className="secondary-button" onClick={()=>{navigator.clipboard?.writeText(p.body+(p.negative?'\nNegative: '+p.negative:''));setMessage('कॉपी अनुरोध भेजा गया।')}}>कॉपी करें</button>{!p.id.startsWith('starter-')&&<button className="danger-button" onClick={async()=>{await deletePrompt(p.id);await refresh()}}>हटाएँ</button>}</div></article>)}</div></section>}
      {section==='characters' && <section className="content-panel"><p className="eyebrow">CHARACTER REGISTRY</p><h2>गट्टू चाचा <span className="locked-pill">LOCKED</span></h2><p>Character ID: <strong>CH-001</strong></p><p>स्वीकृत कैरेक्टर शीट ही अंतिम विज़ुअल रेफरेंस है। बिना अनुमति डिज़ाइन नहीं बदलेगा।</p>{characterImage&&<img className="character-sheet-preview" src={characterImage} alt="गट्टू चाचा की कैरेक्टर शीट"/>}<label className="upload-label">स्वीकृत कैरेक्टर शीट इम्पोर्ट करें<input type="file" accept="image/*" onChange={e=>handleCharacterUpload(e.target.files?.[0])}/></label><p className="small-warning">इमेज केवल इस डिवाइस के IndexedDB में सेव होती है; इसे सार्वजनिक GitHub पर अपलोड नहीं किया जाता।</p><div className="character-facts"><span>सरसों रंग का कुर्ता</span><span>सफेद धोती</span><span>सफेद दाढ़ी और घुमावदार मूँछ</span><span>कंधे पर सफेद गमछा</span></div></section>}
      {section==='workflow' && <section className="content-panel"><p className="eyebrow">ENGINE-AGNOSTIC WORKFLOW</p><h2>प्रोडक्शन वर्कफ़्लो</h2><p>किसी भी AI टूल या मैन्युअल प्रक्रिया का उपयोग करें। Gemini या Google Flow के लिए कोई तय बँटवारा नहीं है।</p><ol className="workflow-list"><li><strong>कहानी और स्क्रिप्ट</strong><span>हुक, दृश्य, संवाद और पंचलाइन तय करें।</span></li><li><strong>स्टोरीबोर्ड</strong><span>हर पार्ट के आरंभ/अंत फ्रेम और कैमरा निरंतरता दर्ज करें।</span></li><li><strong>प्रॉम्प्ट और जनरेशन</strong><span>Prompt Library से कॉपी करें और चुने हुए AI टूल में मैन्युअली उपयोग करें।</span></li><li><strong>कंटिन्यूटी और QC</strong><span>हर प्रोजेक्ट के लिए नीचे manual QC checklist भरें।</span></li><li><strong>एडिट और एक्सपोर्ट</strong><span>Final video को बाहरी editor में assemble करके package export करें।</span></li></ol><div className="section-heading"><h3>Production Continuity & QC</h3></div><label>QC के लिए प्रोजेक्ट चुनें<select value={qcProjectId} onChange={e=>setQcProjectId(e.target.value)}><option value="">प्रोजेक्ट चुनें</option>{projects.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label>{qcProjectId&&<><p className="validation-ok">{qcProgress(qcRecords.find(r=>r.projectId===qcProjectId)?.checks??{}).passed}/{QC_ITEMS.length} जाँच पूरी · {qcProgress(qcRecords.find(r=>r.projectId===qcProjectId)?.checks??{}).percent}%</p>{QC_ITEMS.map(item=><label className="qc-item" key={item.id}><input type="checkbox" checked={qcRecords.find(r=>r.projectId===qcProjectId)?.checks[item.id]===true} onChange={e=>handleQcToggle(item.id,e.target.checked)}/>{item.label}</label>)}</>}<p className="small-warning">यह मानव द्वारा भरी जाने वाली QC सूची है; ऐप वीडियो को देखकर स्वतः continuity प्रमाणित नहीं करता।</p></section>}
      {section==='automation' && <section className="content-panel wide-panel"><p className="eyebrow">END-TO-END PRODUCTION CONTROL</p><h2>वीडियो ऑटोमेशन पाइपलाइन</h2><p>यह पेज कहानी, स्टोरीबोर्ड, प्रॉम्प्ट पैकेज, इम्पोर्टेड क्लिप और QC की स्थिति जोड़ता है। AI वेबसाइट पर वीडियो बनाना अभी आपके चुने टूल में मैन्युअल होगा; ऐप बिना आधिकारिक API के सबमिशन का दावा नहीं करता।</p><div className="form-grid"><label>प्रोजेक्ट<select value={automationProjectId} onChange={e=>{setAutomationProjectId(e.target.value);setAutomationStoryId('')}}><option value="">प्रोजेक्ट चुनें</option>{projects.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label><label>सेव कहानी<select value={automationStoryId} onChange={e=>setAutomationStoryId(e.target.value)}><option value="">कहानी चुनें</option>{stories.filter(s=>s.projectId===automationProjectId).map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select></label></div><button className="primary-button" onClick={startAutomation} disabled={!automationProjectId||!automationStoryId}>ऑटोमेशन रन शुरू / खोलें</button><label>Prompt में जोड़ने वाले निर्देश<textarea rows={3} value={automationPrompt} onChange={e=>setAutomationPrompt(e.target.value)} placeholder="Style, character lock, camera, tool-specific constraints..."/></label>{automationRuns.filter(r=>r.projectId===automationProjectId).map(run=><article className="scene-editor" key={run.id}><div className="scene-heading"><strong>Run · {run.storyId}</strong><span className="muted-label">{run.status}</span></div><div className="button-row"><button className="secondary-button" onClick={()=>downloadPromptPackage(run)}>Prompt handoff डाउनलोड</button><button className="primary-button" onClick={()=>refreshAutomation(run)}>पाइपलाइन जाँचें</button></div><div className="section-heading"><h3>हर पार्ट का Prompt Review</h3></div>{(productionPlans.find(p=>p.projectId===run.projectId)?.clips??[]).map(clip=><label className="qc-item" key={clip.partId}><input type="checkbox" checked={run.promptApprovals?.[clip.partId]===true} onChange={e=>updateAutomationPromptApproval(run,clip.partId,e.target.checked)}/>पार्ट {clip.sequenceNumber}: Prompt handoff देखकर जाँच लिया</label>)}{WORKFLOW_STAGES.map(stage=><div className="part-row" key={stage}><strong>{({story:'कहानी',storyboard:'स्टोरीबोर्ड',prompts:'प्रॉम्प्ट',clip_generation:'क्लिप इम्पोर्ट',continuity:'कंटिन्यूटी QC',audio:'ऑडियो रिव्यू',assembly:'एडिट/असेंबली',final_review:'फाइनल एक्सपोर्ट'} as Record<string,string>)[stage]}</strong><span className="muted-label">{run.stages[stage].status==='complete'?'पूरा':run.stages[stage].status==='ready'?'तैयार':run.stages[stage].status==='in_progress'?'जारी':'रुका हुआ'}</span></div>)}<div className="section-heading"><h3>मानव पुष्टि और अंतिम वीडियो</h3></div><label className="qc-item"><input type="checkbox" checked={run.manualChecks?.audioReviewed===true} onChange={e=>updateAutomationChecks(run,{audioReviewed:e.target.checked})}/>ऑडियो / SFX रिव्यू पूरा</label><label className="qc-item"><input type="checkbox" checked={run.manualChecks?.finalNoBgmConfirmed===true} onChange={e=>updateAutomationChecks(run,{finalNoBgmConfirmed:e.target.checked})}/>No Background Music नियम की पुष्टि</label><label className="qc-item"><input type="checkbox" checked={run.manualChecks?.assemblyReviewed===true} onChange={e=>updateAutomationChecks(run,{assemblyReviewed:e.target.checked})}/>बाहरी एडिटर में assembly और final review पूरा</label><label>अंतिम वीडियो फ़ाइल इम्पोर्ट करें<input type="file" accept="video/*" onChange={e=>handleFinalExportUpload(run,e.target.files?.[0])}/></label><p className="small-warning">{run.finalExportAssetId?'Final video asset सेव है: '+run.finalExportAssetId:'Final video अभी इम्पोर्ट नहीं हुई।'}</p><div className="form-grid"><label>अंतिम अवधि (सेकंड)<input type="number" min="1" max="120" value={run.manualChecks?.finalDurationSeconds??0} onChange={e=>updateAutomationChecks(run,{finalDurationSeconds:Number(e.target.value)})}/></label><label>Aspect ratio<input value={run.manualChecks?.finalAspectRatio??''} onChange={e=>updateAutomationChecks(run,{finalAspectRatio:e.target.value})} placeholder="9:16"/></label><label>Resolution<input value={run.manualChecks?.finalResolution??''} onChange={e=>updateAutomationChecks(run,{finalResolution:e.target.value})} placeholder="1080x1920"/></label></div><p className="small-warning">Final MP4 rendering, automatic video inspection, audio mixing और external AI website submission इस build में उपलब्ध नहीं हैं। Video को बाहरी editor में बनाकर यहाँ इम्पोर्ट करें। ऐप file + entered metadata जाँचता है, video content को स्वतः सत्यापित नहीं करता।</p></article>)}</section>}
      {section==='settings' && <><section className="content-panel wide-panel"><p className="eyebrow">LOCAL DATA · IMPORT · EXPORT</p><h2>सेटिंग और बैकअप</h2><p>डेटा इसी ब्राउज़र के IndexedDB में रहता है।</p><div className="button-row"><button className="primary-button" disabled={busy} onClick={handleExport}>पूरा JSON बैकअप डाउनलोड करें</button><label className="secondary-button file-button">JSON बैकअप इम्पोर्ट करें<input type="file" accept="application/json,.json" onChange={e=>handleImport(e.target.files?.[0])}/></label></div><div className="section-heading"><h3>ZIP Production Package</h3></div><label>प्रोजेक्ट चुनें<select value={packageProjectId} onChange={e=>setPackageProjectId(e.target.value)}><option value="">प्रोजेक्ट चुनें</option>{projects.map(p=><option key={p.id} value={p.id}>{p.title} · {p.episode}</option>)}</select></label><div className="button-row"><button className="primary-button" disabled={busy||!packageProjectId} onClick={handlePackageExport}>प्रोजेक्ट ZIP बनाएँ</button><label className="secondary-button file-button">ZIP इम्पोर्ट करें<input type="file" accept=".zip,application/zip" onChange={e=>handlePackageImport(e.target.files?.[0])}/></label></div><p className="small-warning">ZIP में चुना हुआ प्रोजेक्ट, उससे जुड़ी कहानियाँ और उपलब्ध assets शामिल हैं। MVP ZIP uncompressed है और 100 MB तक सीमित है। समान ID वाले रिकॉर्ड इम्पोर्ट पर अपडेट हो सकते हैं; पहले बैकअप लें।</p></section></>}
    </main></div>
}
function RuleCard({value,label}:{value:string;label:string}){return <article className="rule-card"><strong>{value}</strong><span>{label}</span></article>}
function ProjectCard({project,onEdit,onDelete}:{project:StudioProject;onEdit:(project:StudioProject)=>void;onDelete:(id:string)=>void}){return <article className="project-card"><div><strong>{project.title}</strong><span>{project.episode} · {statusLabels[project.status]} · {project.parts.length} पार्ट</span></div><div className="button-row"><button className="secondary-button" onClick={()=>onEdit(project)}>खोलें</button><button className="danger-button" onClick={()=>onDelete(project.id)}>हटाएँ</button></div></article>}
function App() {
  const [authorized, setAuthorized] = useState(false)
  if (!authorized) return <AuthPanel onAuthorized={() => setAuthorized(true)} />
  return <StudioApp />
}

export default App
