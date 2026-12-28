import { validateProductionParts, type ProductionPart } from './projectRules'
import type { StoryDocument } from './storyboard'
import { WORKFLOW_STAGES, type AutomationRun } from './automation'
import { PROMPT_CATEGORIES, validatePrompt, type PromptTemplate } from './promptLibrary'
import { QC_ITEMS } from './continuityQc'
import { validateProductionPlan, type ProductionPlan } from './videoProduction'
import { createZip, readZip } from './zipPackage'

export type StudioProject = { id:string; title:string; episode:string; status:'planning'|'production'|'review'|'complete'; notes:string; parts:ProductionPart[]; updatedAt:string }
export type StoredAsset = { id:string; name:string; type:string; blob:Blob; updatedAt:string; projectId?:string }
export type QcRecord = {id:string;projectId:string;checks:Record<string,boolean>;updatedAt:string}
const DB_NAME='desi-ai-3d-video-studio',DB_VERSION=6
const PROJECT_STORE='projects',ASSET_STORE='assets',STORY_STORE='stories',PROMPT_STORE='prompts',QC_STORE='qc',PRODUCTION_STORE='productionPlans',AUTOMATION_STORE='automationRuns'
function openDatabase():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{if(!('indexedDB'in window)){reject(new Error('इस ब्राउज़र में IndexedDB उपलब्ध नहीं है।'));return}const request=indexedDB.open(DB_NAME,DB_VERSION);request.onupgradeneeded=()=>{const db=request.result;for(const name of [PROJECT_STORE,ASSET_STORE,STORY_STORE,PROMPT_STORE,QC_STORE,PRODUCTION_STORE,AUTOMATION_STORE])if(!db.objectStoreNames.contains(name))db.createObjectStore(name,{keyPath:'id'})};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error??new Error('डेटाबेस नहीं खुल सका।'))})}
async function runRequest<T>(storeName:string,mode:IDBTransactionMode,action:(store:IDBObjectStore)=>IDBRequest<T>):Promise<T>{
 const db=await openDatabase()
 try{
  return await new Promise<T>((resolve,reject)=>{
   const tx=db.transaction(storeName,mode)
   let result:T|undefined
   let requestError:unknown=null
   tx.oncomplete=()=>resolve(result as T)
   tx.onerror=()=>reject(requestError??tx.error??new Error('डेटाबेस ट्रांजैक्शन विफल हुआ।'))
   tx.onabort=()=>reject(requestError??tx.error??new Error('डेटाबेस ट्रांजैक्शन रद्द हुआ; बदलाव सेव नहीं हुए।'))
   try{
    const request=action(tx.objectStore(storeName))
    request.onsuccess=()=>{result=request.result}
    request.onerror=()=>{requestError=request.error??new Error('डेटा सेव नहीं हो सका।')}
   }catch(error){
    requestError=error instanceof DOMException?error:new DOMException('डेटा ऑपरेशन शुरू नहीं हो सका।','UnknownError')
    try{tx.abort()}catch{}
   }
  })
 }finally{db.close()}
}
export const listProjects=()=>runRequest<StudioProject[]>(PROJECT_STORE,'readonly',s=>s.getAll())
export const saveProject=(p:StudioProject)=>runRequest<IDBValidKey>(PROJECT_STORE,'readwrite',s=>s.put(p))
async function deleteRecords(entries:Array<{store:string;id:string}>):Promise<void>{
 const db=await openDatabase()
 try{await new Promise<void>((resolve,reject)=>{
  const stores=[...new Set(entries.map(entry=>entry.store))]
  const tx=db.transaction(stores,'readwrite')
  for(const entry of entries)tx.objectStore(entry.store).delete(entry.id)
  tx.oncomplete=()=>resolve()
  tx.onerror=()=>reject(tx.error??new Error('रिकॉर्ड हटाने का ट्रांजैक्शन विफल हुआ।'))
  tx.onabort=()=>reject(tx.error??new Error('रिकॉर्ड हटाना रद्द हुआ।'))
 })}finally{db.close()}
}
export async function deleteProject(id:string){
 const [stories,plans,assets,qcRecords,automationRuns]=await Promise.all([listStories(),listProductionPlans(),listAssets(),listQcRecords(),listAutomationRuns()])
 const entries:Array<{store:string;id:string}>=[{store:PROJECT_STORE,id}]
 for(const story of stories.filter(item=>item.projectId===id))entries.push({store:STORY_STORE,id:story.id})
 for(const plan of plans.filter(item=>item.projectId===id))entries.push({store:PRODUCTION_STORE,id:plan.id})
 for(const asset of assets.filter(item=>item.projectId===id))entries.push({store:ASSET_STORE,id:asset.id})
 for(const record of qcRecords.filter(item=>item.projectId===id))entries.push({store:QC_STORE,id:record.id})
 for(const run of automationRuns.filter(item=>item.projectId===id))entries.push({store:AUTOMATION_STORE,id:run.id})
 await deleteRecords(entries)
}
export const listStories=()=>runRequest<StoryDocument[]>(STORY_STORE,'readonly',s=>s.getAll())
export const saveStory=(p:StoryDocument)=>runRequest<IDBValidKey>(STORY_STORE,'readwrite',s=>s.put(p))
export const deleteStory=(id:string)=>runRequest<undefined>(STORY_STORE,'readwrite',s=>s.delete(id))
export const listPrompts=()=>runRequest<PromptTemplate[]>(PROMPT_STORE,'readonly',s=>s.getAll())
export const savePrompt=(p:PromptTemplate)=>runRequest<IDBValidKey>(PROMPT_STORE,'readwrite',s=>s.put(p))
export const deletePrompt=(id:string)=>runRequest<undefined>(PROMPT_STORE,'readwrite',s=>s.delete(id))
export const listQcRecords=()=>runRequest<QcRecord[]>(QC_STORE,'readonly',s=>s.getAll())
export const saveQcRecord=(record:QcRecord)=>runRequest<IDBValidKey>(QC_STORE,'readwrite',s=>s.put(record))
export const listProductionPlans=()=>runRequest<ProductionPlan[]>(PRODUCTION_STORE,'readonly',s=>s.getAll())
export const listAutomationRuns=()=>runRequest<AutomationRun[]>(AUTOMATION_STORE,'readonly',s=>s.getAll())
export const saveAutomationRun=(run:AutomationRun)=>runRequest<IDBValidKey>(AUTOMATION_STORE,'readwrite',s=>s.put(run))
export const deleteAutomationRun=(id:string)=>runRequest<undefined>(AUTOMATION_STORE,'readwrite',s=>s.delete(id))
export const saveProductionPlan=(plan:ProductionPlan)=>runRequest<IDBValidKey>(PRODUCTION_STORE,'readwrite',s=>s.put(plan))
export const deleteProductionPlan=(id:string)=>runRequest<undefined>(PRODUCTION_STORE,'readwrite',s=>s.delete(id))
export const getAsset=(id:string)=>runRequest<StoredAsset|undefined>(ASSET_STORE,'readonly',s=>s.get(id))
export const listAssets=()=>runRequest<StoredAsset[]>(ASSET_STORE,'readonly',s=>s.getAll())
export const saveAsset=(a:StoredAsset)=>runRequest<IDBValidKey>(ASSET_STORE,'readwrite',s=>s.put(a))
export async function saveClipUpload(asset:StoredAsset,plan:ProductionPlan):Promise<void>{
 const db=await openDatabase()
 try{
  await new Promise<void>((resolve,reject)=>{
   const tx=db.transaction([ASSET_STORE,PRODUCTION_STORE],'readwrite')
   tx.oncomplete=()=>resolve()
   tx.onerror=()=>reject(tx.error??new Error('Clip और production plan सेव नहीं हो सके।'))
   tx.onabort=()=>reject(tx.error??new Error('Clip upload transaction रद्द हुआ; कोई बदलाव सेव नहीं हुआ।'))
   try{
    tx.objectStore(ASSET_STORE).put(asset)
    tx.objectStore(PRODUCTION_STORE).put(plan)
   }catch(error){
    try{tx.abort()}catch{}
    reject(error instanceof Error?error:new Error('Clip upload डेटा अमान्य है।'))
   }
  })
 }finally{db.close()}
}
async function writeRecords(entries:Array<{store:string;record:object}>):Promise<void>{
 if(entries.length===0)return
 const db=await openDatabase()
 try{await new Promise<void>((resolve,reject)=>{
  const stores=[...new Set(entries.map(entry=>entry.store))]
  const tx=db.transaction(stores,'readwrite')
  for(const entry of entries)tx.objectStore(entry.store).put(entry.record)
  tx.oncomplete=()=>resolve()
  tx.onerror=()=>reject(tx.error??new Error('इम्पोर्ट ट्रांजैक्शन विफल हुआ।'))
  tx.onabort=()=>reject(tx.error??new Error('इम्पोर्ट रद्द हुआ; कोई रिकॉर्ड सेव नहीं हुआ।'))
 })}finally{db.close()}
}
async function collectBackup(){const [projects,stories,prompts,assets,qc,productionPlans,automationRuns]=await Promise.all([listProjects(),listStories(),listPrompts(),listAssets(),listQcRecords(),listProductionPlans(),listAutomationRuns()]);const assetPayload=await Promise.all(assets.map(async a=>({id:a.id,name:a.name,type:a.type,updatedAt:a.updatedAt,blobData:Array.from(new Uint8Array(await a.blob.arrayBuffer())),projectId:a.projectId})));return {format:'desi-ai-studio-backup',version:5,exportedAt:new Date().toISOString(),projects,stories,prompts,qc,productionPlans,automationRuns,assets:assetPayload}}
export async function exportBackup():Promise<Blob>{return new Blob([JSON.stringify(await collectBackup())],{type:'application/json'})}
type BackupData={format?:string;version?:number;exportedAt?:string;projects?:StudioProject[];stories?:StoryDocument[];prompts?:PromptTemplate[];qc?:QcRecord[];productionPlans?:ProductionPlan[];automationRuns?:AutomationRun[];assets?:Array<{id:string;name:string;type:string;updatedAt:string;blobData:number[];projectId?:string}>}
function isRecord(value:unknown):value is Record<string,unknown>{return !!value&&typeof value==='object'&&!Array.isArray(value)}
function validId(value:unknown):value is string{return typeof value==='string'&&value.length>0&&value.length<=200&&!/[\u0000-\u001f]/.test(value)}
function validText(value:unknown,max=50000):value is string{return typeof value==='string'&&value.length<=max}
function validTimestamp(value:unknown):value is string{return typeof value==='string'&&value.length<=64&&Number.isFinite(Date.parse(value))}
function validParts(value:unknown,complete:boolean):value is ProductionPart[]{
 if(!Array.isArray(value)||value.length>(complete?6:6))return false
 const ids=new Set<string>(),numbers=new Set<number>()
 for(const part of value){
  if(!isRecord(part)||!validId(part.id)||!Number.isInteger(part.sequenceNumber)||Number(part.sequenceNumber)<1||Number(part.sequenceNumber)>6||!Number.isInteger(part.durationSeconds)||Number(part.durationSeconds)<1||Number(part.durationSeconds)>10)return false
  if(ids.has(part.id)||numbers.has(Number(part.sequenceNumber)))return false
  ids.add(part.id);numbers.add(Number(part.sequenceNumber))
 }
 return complete?validateProductionParts(value as ProductionPart[]).valid:true
}
function validProject(value:unknown):value is StudioProject{
 if(!isRecord(value)||!validId(value.id)||!validText(value.title,300)||!value.title.trim()||!validText(value.episode,100)||!value.episode.trim()||!['planning','production','review','complete'].includes(String(value.status))||!validText(value.notes)||!validTimestamp(value.updatedAt)||!validParts(value.parts,true))return false
 return true
}
function validStory(value:unknown):value is StoryDocument{
 if(!isRecord(value)||!validId(value.id)||!validId(value.projectId)||!validText(value.title,300)||!value.title.trim()||!validText(value.logline,5000)||!validText(value.hook,5000)||!validText(value.synopsis,20000)||!validText(value.script,50000)||!validText(value.punchline,5000)||value.aspectRatio!=='9:16'||!validTimestamp(value.updatedAt)||!validParts(value.parts,false)||!Array.isArray(value.scenes)||value.scenes.length>30)return false
 if(value.idea!==undefined&&!validText(value.idea,5000))return false
 if(value.approvalStatus!==undefined&&!['draft','approved'].includes(String(value.approvalStatus)))return false
 if(value.characters!==undefined){
  if(!Array.isArray(value.characters)||value.characters.length>20)return false
  const characterIds=new Set<string>()
  for(const character of value.characters){
   if(!isRecord(character)||!validId(character.id)||!validText(character.name,200)||!character.name.trim()||!validText(character.role,500)||!character.role.trim()||!validText(character.appearance,5000)||!character.appearance.trim()||!validText(character.voice,3000)||!character.voice.trim()||!['locked-approved','needs-review'].includes(String(character.referenceStatus))||typeof character.approved!=='boolean'||characterIds.has(character.id))return false
   if(character.referenceStatus==='locked-approved'&&character.approved!==true)return false
   characterIds.add(character.id)
  }
 }
 const ids=new Set<string>(),numbers=new Set<number>()
 for(const scene of value.scenes){
  if(!isRecord(scene)||!validId(scene.id)||!Number.isInteger(scene.sceneNumber)||Number(scene.sceneNumber)<1||Number(scene.sceneNumber)>30)return false
  if(!validText(scene.title,300)||!validText(scene.location,1000)||!validText(scene.action,10000)||!validText(scene.dialogue,10000)||!validText(scene.sfx,3000)||!validText(scene.camera,3000)||!validText(scene.startFrame,5000)||!validText(scene.endFrame,5000)||!validText(scene.continuityNotes,5000))return false
  if(ids.has(scene.id)||numbers.has(Number(scene.sceneNumber)))return false
  ids.add(scene.id);numbers.add(Number(scene.sceneNumber))
 }
 return true
}
function validPrompt(value:unknown):value is PromptTemplate{
 if(!isRecord(value)||!validId(value.id)||!validText(value.title,120)||!validText(value.body,20000)||!validText(value.negative,20000)||!Array.isArray(value.tags)||value.tags.length>100||!value.tags.every(tag=>validText(tag,100))||!validTimestamp(value.updatedAt)||!PROMPT_CATEGORIES.includes(value.category as never))return false
 return validatePrompt(value as Pick<PromptTemplate,'title'|'body'>).valid
}
function validQc(value:unknown):value is QcRecord{
 if(!isRecord(value)||!validId(value.id)||!validId(value.projectId)||!validTimestamp(value.updatedAt)||!isRecord(value.checks))return false
 const allowed=new Set<string>(QC_ITEMS.map(item=>item.id))
 return Object.entries(value.checks).every(([key,checked])=>allowed.has(key)&&typeof checked==='boolean')
}
function validPlan(value:unknown,project:StudioProject):value is ProductionPlan{
 if(!isRecord(value)||!validId(value.id)||value.projectId!==project.id||value.aspectRatio!=='9:16'||value.resolution!=='1080x1920'||!validTimestamp(value.updatedAt)||!Array.isArray(value.clips))return false
 const ids=new Set<string>(),partIds=new Set<string>(),sequences=new Set<number>()
 for(const clip of value.clips){
  if(!isRecord(clip)||!validId(clip.id)||!validId(clip.partId)||!Number.isInteger(clip.sequenceNumber)||Number(clip.sequenceNumber)<1||Number(clip.sequenceNumber)>6||!Number.isInteger(clip.durationSeconds)||Number(clip.durationSeconds)<1||Number(clip.durationSeconds)>10||!['planned','generated','review','approved'].includes(String(clip.status))||!validText(clip.toolName,500)||!validText(clip.sourceFileName,500)||!validText(clip.startFrameRef,2000)||!validText(clip.endFrameRef,2000)||!validText(clip.notes,5000)||ids.has(clip.id)||partIds.has(clip.partId)||sequences.has(Number(clip.sequenceNumber)))return false
  ids.add(clip.id);partIds.add(clip.partId);sequences.add(Number(clip.sequenceNumber))
 }
 return validateProductionPlan(value as ProductionPlan,project.parts).valid
}
function validAutomationRun(value:unknown):value is AutomationRun{
 if(!isRecord(value)||!validId(value.id)||!validId(value.projectId)||!validId(value.storyId)||!['active','blocked','complete'].includes(String(value.status))||!validTimestamp(value.updatedAt)||!isRecord(value.stages)||!Array.isArray(value.attempts)||value.attempts.length>500)return false
 const stages=value.stages as Record<string,unknown>
 if(!WORKFLOW_STAGES.every(stage=>isRecord(stages[stage])&&['blocked','ready','in_progress','complete','failed'].includes(String((stages[stage] as Record<string,unknown>).status))&&Array.isArray((stages[stage] as Record<string,unknown>).evidence)&&((stages[stage] as Record<string,unknown>).evidence as unknown[]).every(item=>validText(item,2000))&&validText((stages[stage] as Record<string,unknown>).note,5000)))return false
 if(value.finalExportAssetId!==undefined&&!validId(value.finalExportAssetId))return false
 if(value.promptApprovals!==undefined&&(!isRecord(value.promptApprovals)||!Object.entries(value.promptApprovals).every(([partId,approved])=>validId(partId)&&typeof approved==='boolean')))return false
 if(value.manualChecks!==undefined){const m=value.manualChecks;if(!isRecord(m)||typeof m.audioReviewed!=='boolean'||typeof m.assemblyReviewed!=='boolean'||typeof m.finalNoBgmConfirmed!=='boolean'||!Number.isFinite(m.finalDurationSeconds)||!validText(m.finalAspectRatio,20)||!validText(m.finalResolution,40))return false}
 return value.attempts.every(attempt=>isRecord(attempt)&&validId(attempt.id)&&validId(attempt.partId)&&validId(attempt.toolProfileId)&&['MANUAL','FILE_HANDOFF','OFFICIAL_API','UNAVAILABLE'].includes(String(attempt.accessMode))&&['prepared','submitted','generated','imported','failed','cancelled'].includes(String(attempt.status))&&validId(attempt.promptVersionId)&&typeof attempt.costApproved==='boolean'&&validTimestamp(attempt.createdAt)&&(attempt.outputAssetId===undefined||validId(attempt.outputAssetId))&&(attempt.externalJobId===undefined||validText(attempt.externalJobId,500)))
}
function validAssetPayload(value:unknown):value is NonNullable<BackupData['assets']>[number]{
 if(!isRecord(value)||!validId(value.id)||!validText(value.name,500)||!value.name.trim()||!validText(value.type,150)||!/^[-\w.+]+\/[-\w.+]+$/.test(value.type)||!validTimestamp(value.updatedAt)||!Array.isArray(value.blobData)||value.blobData.length>50*1024*1024||!value.blobData.every(byte=>Number.isInteger(byte)&&byte>=0&&byte<=255))return false
 if(value.projectId!==undefined&&!validId(value.projectId))return false
 if(value.id==='CH-001-sheet'&&(value.projectId!==undefined||!value.type.startsWith('image/')))return false
 return true
}
function validateBackup(input:unknown):asserts input is BackupData&{projects:StudioProject[];assets:NonNullable<BackupData['assets']>}{
 if(!isRecord(input)||input.format!=='desi-ai-studio-backup'||![1,2,3,4,5].includes(Number(input.version))||!Array.isArray(input.projects))throw new Error('यह Desi Studio का मान्य बैकअप नहीं है।')
 if(input.exportedAt!==undefined&&!validTimestamp(input.exportedAt))throw new Error('बैकअप की export date अमान्य है।')
 const rows=['stories','prompts','qc','productionPlans','automationRuns','assets'] as const
 for(const key of rows)if(input[key]!==undefined&&!Array.isArray(input[key]))throw new Error('बैकअप में '+key+' सूची अमान्य है।')
 const projects=input.projects,stories=(input.stories??[]) as unknown[],prompts=(input.prompts??[]) as unknown[],qc=(input.qc??[]) as unknown[],plans=(input.productionPlans??[]) as unknown[],automationRuns=(input.automationRuns??[]) as unknown[],assets=(input.assets??[]) as unknown[]
 if(projects.length>500||assets.length>2000||stories.length>1000||prompts.length>2000||qc.length>500||plans.length>500||automationRuns.length>500)throw new Error('बैकअप में रिकॉर्ड की संख्या सुरक्षित सीमा से अधिक है।')
 if(!projects.every(validProject)||!stories.every(validStory)||!prompts.every(validPrompt)||!qc.every(validQc)||!automationRuns.every(validAutomationRun)||!assets.every(validAssetPayload))throw new Error('बैकअप में किसी रिकॉर्ड का पूरा schema अमान्य है।')
 const projectIds=new Set((projects as StudioProject[]).map(x=>x.id))
 const unique=(items:unknown[],getId:(item:unknown)=>string)=>{const ids=items.map(getId);return new Set(ids).size===ids.length}
 if(!unique(projects,x=>(x as StudioProject).id)||!unique(stories,x=>(x as StoryDocument).id)||!unique(prompts,x=>(x as PromptTemplate).id)||!unique(qc,x=>(x as QcRecord).id)||!unique(plans,x=>(x as ProductionPlan).id)||!unique(automationRuns,x=>(x as AutomationRun).id)||!unique(assets,x=>(x as {id:string}).id)||!unique(qc,x=>(x as QcRecord).projectId)||!unique(plans,x=>(x as ProductionPlan).projectId))throw new Error('बैकअप में duplicate record ID या project record मिला।')
 if((stories as StoryDocument[]).some(x=>!projectIds.has(x.projectId))||(qc as QcRecord[]).some(x=>!projectIds.has(x.projectId))||(plans as ProductionPlan[]).some(x=>!projectIds.has(x.projectId))||(automationRuns as AutomationRun[]).some(x=>!projectIds.has(x.projectId)||!(stories as StoryDocument[]).some(story=>story.id===x.storyId&&story.projectId===x.projectId))||(assets as NonNullable<BackupData['assets']>).some(x=>x.projectId&&!projectIds.has(x.projectId)))throw new Error('बैकअप में किसी रिकॉर्ड का project link मौजूद नहीं है।')
 const projectById=new Map((projects as StudioProject[]).map(x=>[x.id,x]))
 if((plans as ProductionPlan[]).some(plan=>!validPlan(plan,projectById.get(plan.projectId)!)))throw new Error('बैकअप में Production Plan अमान्य है।')
 const totalBytes=(assets as NonNullable<BackupData['assets']>).reduce((sum,a)=>sum+a.blobData.length,0)
 if(totalBytes>100*1024*1024)throw new Error('बैकअप assets कुल 100 MB से बड़े हैं।')
 input.assets=assets
}
async function persistBackup(data:BackupData){
 validateBackup(data)
 const assets=data.assets??[],stories=data.stories??[],prompts=data.prompts??[],qc=data.qc??[],plans=data.productionPlans??[],automationRuns=data.automationRuns??[]
 const entries:Array<{store:string;record:object}>=[]
 for(const p of data.projects!)entries.push({store:PROJECT_STORE,record:p})
 for(const story of stories)entries.push({store:STORY_STORE,record:story})
 for(const prompt of prompts)entries.push({store:PROMPT_STORE,record:prompt})
 for(const record of qc)entries.push({store:QC_STORE,record:record})
 for(const plan of plans)entries.push({store:PRODUCTION_STORE,record:plan})
 for(const run of automationRuns)entries.push({store:AUTOMATION_STORE,record:run})
 for(const asset of assets)entries.push({store:ASSET_STORE,record:{id:asset.id,name:asset.name,type:asset.type,blob:new Blob([new Uint8Array(asset.blobData)],{type:asset.type}),updatedAt:asset.updatedAt,projectId:asset.projectId}})
 await writeRecords(entries)
}
export async function importBackup(file:File):Promise<void>{
 if(file.size>100*1024*1024)throw new Error('JSON बैकअप 100 MB से बड़ा है।')
 let data:unknown
 try{data=JSON.parse(await file.text())}catch{throw new Error('JSON बैकअप पढ़ा नहीं जा सका।')}
 await persistBackup(data as BackupData)
}
export async function exportProductionPackage(projectId:string):Promise<Blob>{const project=(await listProjects()).find(p=>p.id===projectId);if(!project)throw new Error('चुना हुआ प्रोजेक्ट नहीं मिला।');const stories=(await listStories()).filter(s=>s.projectId===projectId),allAssets=await listAssets(),assets=allAssets.filter(a=>a.projectId===projectId||a.id==='CH-001-sheet'),productionPlan=(await listProductionPlans()).find(p=>p.projectId===projectId);const manifest={format:'desi-ai-production-package',version:2,createdAt:new Date().toISOString(),project,stories,productionPlan,assets:assets.map(a=>({id:a.id,name:a.name,type:a.type,updatedAt:a.updatedAt,projectId:a.projectId,path:'media/'+encodeURIComponent(a.id)+'-'+encodeURIComponent(a.name)}))};const files=[{path:'manifest.json',data:JSON.stringify(manifest,null,2)},{path:'README.txt',data:'Desi AI 3D Video Studio production package. Import this ZIP in the Studio. Media files are stored in media/. No credentials or API keys are included.'}];for(let i=0;i<assets.length;i++)files.push({path:manifest.assets[i].path,data:assets[i].blob} as never);const zip=await createZip(files);if(zip.size>100*1024*1024)throw new Error('Production ZIP 100 MB से बड़ा है; कम media files शामिल करें।');return zip}
export async function importProductionPackage(file:File):Promise<{projects:number;stories:number;assets:number}>{
 const entries=await readZip(file)
 const manifestBytes=entries.get('manifest.json')
 if(!manifestBytes)throw new Error('Production ZIP में manifest.json नहीं मिला।')
 let raw:unknown
 try{raw=JSON.parse(new TextDecoder().decode(manifestBytes))}catch{throw new Error('Production package manifest अमान्य है।')}
 if(!isRecord(raw)||raw.format!=='desi-ai-production-package'||![1,2].includes(Number(raw.version))||!validProject(raw.project)||!Array.isArray(raw.stories)||!Array.isArray(raw.assets))throw new Error('Production package का पूरा schema समर्थित नहीं है।')
 const project=raw.project,stories=raw.stories as unknown[],metas=raw.assets as unknown[]
 if(stories.length>1000||metas.length>2000)throw new Error('पैकेज में रिकॉर्ड की संख्या सीमा से अधिक है।')
 if(!stories.every(validStory)||stories.some(story=>(story as StoryDocument).projectId!==project.id))throw new Error('पैकेज में किसी कहानी का पूरा schema या project link अमान्य है।')
 const storyIds=new Set((stories as StoryDocument[]).map(x=>x.id))
 if(storyIds.size!==stories.length)throw new Error('पैकेज में duplicate story ID मिली।')
 let plan:ProductionPlan|undefined
 if(raw.productionPlan!==undefined&&raw.productionPlan!==null){
  if(!validPlan(raw.productionPlan,project))throw new Error('Production plan का पूरा schema या project link अमान्य है।')
  plan=raw.productionPlan
 }
 if(!entries.has('README.txt')||entries.size!==metas.length+2)throw new Error('ZIP में अनजान या अतिरिक्त फ़ाइल मिली।')
 const pending:StoredAsset[]=[],paths=new Set<string>(),assetIds=new Set<string>()
 for(const item of metas){
  if(!isRecord(item)||!validId(item.id)||!validText(item.name,500)||!item.name.trim()||!validText(item.type,150)||!/^[-\w.+]+\/[-\w.+]+$/.test(item.type)||!validTimestamp(item.updatedAt)||!validText(item.path,2000))throw new Error('Asset metadata schema अमान्य है।')
  const expectedPath='media/'+encodeURIComponent(item.id)+'-'+encodeURIComponent(item.name)
  if(item.path!==expectedPath||paths.has(item.path)||assetIds.has(item.id))throw new Error('Asset path या ID duplicate अथवा अमान्य है।')
  if(item.id==='CH-001-sheet'){
   if(item.projectId!==undefined||!String(item.type).startsWith('image/'))throw new Error('Global character reference की ownership अमान्य है।')
  }else if(item.projectId!==undefined&&item.projectId!==project.id)throw new Error('Package asset किसी दूसरे project से जुड़ा है।')
  paths.add(item.path);assetIds.add(item.id)
  const bytes=entries.get(item.path)
  if(!bytes||bytes.length>50*1024*1024)throw new Error('पैकेज में media file गायब है या 50 MB से बड़ी है।')
  pending.push({id:item.id,name:item.name,type:item.type,updatedAt:item.updatedAt,projectId:item.id==='CH-001-sheet'?undefined:project.id,blob:new Blob([bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength) as ArrayBuffer],{type:item.type})})
 }
 const totalBytes=pending.reduce((sum,a)=>sum+a.blob.size,0)
 if(totalBytes>100*1024*1024)throw new Error('पैकेज के media assets कुल 100 MB से बड़े हैं।')
 const [existingStories,existingPlans,existingAssets]=await Promise.all([listStories(),listProductionPlans(),listAssets()])
 for(const story of stories as StoryDocument[]){const old=existingStories.find(x=>x.id===story.id);if(old&&old.projectId!==project.id)throw new Error('कहानी ID पहले से किसी दूसरे project में उपयोग हो रही है।')}
 for(const asset of pending){const old=existingAssets.find(x=>x.id===asset.id);if(old&&old.projectId!==asset.projectId)throw new Error('Asset ID पहले से किसी दूसरे project या global reference में उपयोग हो रही है।')}
 if(plan){const old=existingPlans.find(x=>x.id===plan!.id);if(old&&old.projectId!==project.id)throw new Error('Production Plan ID पहले से किसी दूसरे project में उपयोग हो रही है।')}
 const writes:Array<{store:string;record:object}>=[{store:PROJECT_STORE,record:project}]
 for(const story of stories as StoryDocument[])writes.push({store:STORY_STORE,record:story})
 if(plan)writes.push({store:PRODUCTION_STORE,record:plan})
 for(const asset of pending){
  if(asset.id==='CH-001-sheet'&&existingAssets.some(x=>x.id==='CH-001-sheet'))continue
  writes.push({store:ASSET_STORE,record:asset})
 }
 await writeRecords(writes)
 return {projects:1,stories:stories.length,assets:pending.length}
}
