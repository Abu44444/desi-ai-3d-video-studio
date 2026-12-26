import type { ProductionPart } from './projectRules'
import type { StoryDocument } from './storyboard'
import type { PromptTemplate } from './promptLibrary'
import { validateProductionPlan, type ProductionPlan } from './videoProduction'
import { createZip, readZip } from './zipPackage'

export type StudioProject = { id:string; title:string; episode:string; status:'planning'|'production'|'review'|'complete'; notes:string; parts:ProductionPart[]; updatedAt:string }
export type StoredAsset = { id:string; name:string; type:string; blob:Blob; updatedAt:string; projectId?:string }
export type QcRecord = {id:string;projectId:string;checks:Record<string,boolean>;updatedAt:string}
const DB_NAME='desi-ai-3d-video-studio',DB_VERSION=5
const PROJECT_STORE='projects',ASSET_STORE='assets',STORY_STORE='stories',PROMPT_STORE='prompts',QC_STORE='qc',PRODUCTION_STORE='productionPlans'
function openDatabase():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{if(!('indexedDB'in window)){reject(new Error('इस ब्राउज़र में IndexedDB उपलब्ध नहीं है।'));return}const request=indexedDB.open(DB_NAME,DB_VERSION);request.onupgradeneeded=()=>{const db=request.result;for(const name of [PROJECT_STORE,ASSET_STORE,STORY_STORE,PROMPT_STORE,QC_STORE,PRODUCTION_STORE])if(!db.objectStoreNames.contains(name))db.createObjectStore(name,{keyPath:'id'})};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error??new Error('डेटाबेस नहीं खुल सका।'))})}
async function runRequest<T>(storeName:string,mode:IDBTransactionMode,action:(store:IDBObjectStore)=>IDBRequest<T>):Promise<T>{const db=await openDatabase();return new Promise<T>((resolve,reject)=>{const tx=db.transaction(storeName,mode),request=action(tx.objectStore(storeName));request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error??new Error('डेटा सेव नहीं हो सका।'));tx.onerror=()=>reject(tx.error??new Error('डेटाबेस ट्रांजैक्शन विफल हुआ।'))}).finally(()=>db.close())}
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
 const [stories,plans,assets,qcRecords]=await Promise.all([listStories(),listProductionPlans(),listAssets(),listQcRecords()])
 const entries:Array<{store:string;id:string}>=[{store:PROJECT_STORE,id}]
 for(const story of stories.filter(item=>item.projectId===id))entries.push({store:STORY_STORE,id:story.id})
 for(const plan of plans.filter(item=>item.projectId===id))entries.push({store:PRODUCTION_STORE,id:plan.id})
 for(const asset of assets.filter(item=>item.projectId===id))entries.push({store:ASSET_STORE,id:asset.id})
 for(const record of qcRecords.filter(item=>item.projectId===id))entries.push({store:QC_STORE,id:record.id})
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
async function collectBackup(){const [projects,stories,prompts,assets,qc,productionPlans]=await Promise.all([listProjects(),listStories(),listPrompts(),listAssets(),listQcRecords(),listProductionPlans()]);const assetPayload=await Promise.all(assets.map(async a=>({id:a.id,name:a.name,type:a.type,updatedAt:a.updatedAt,blobData:Array.from(new Uint8Array(await a.blob.arrayBuffer())),projectId:a.projectId})));return {format:'desi-ai-studio-backup',version:4,exportedAt:new Date().toISOString(),projects,stories,prompts,qc,productionPlans,assets:assetPayload}}
export async function exportBackup():Promise<Blob>{return new Blob([JSON.stringify(await collectBackup())],{type:'application/json'})}
type BackupData={format?:string;version?:number;projects?:StudioProject[];stories?:StoryDocument[];prompts?:PromptTemplate[];qc?:QcRecord[];productionPlans?:ProductionPlan[];assets?:Array<{id:string;name:string;type:string;updatedAt:string;blobData:number[];projectId?:string}>}
function validateBackup(data:BackupData):asserts data is BackupData&{projects:StudioProject[];assets:NonNullable<BackupData['assets']>}{
 if(data.format!=='desi-ai-studio-backup'||![1,2,3,4].includes(data.version??0)||!Array.isArray(data.projects)||!Array.isArray(data.assets))throw new Error('यह Desi Studio का मान्य बैकअप नहीं है।')
 if(data.projects.length>500||data.assets.length>2000||(data.stories?.length??0)>1000||(data.prompts?.length??0)>2000||(data.qc?.length??0)>500||(data.productionPlans?.length??0)>500)throw new Error('बैकअप में रिकॉर्ड की संख्या सुरक्षित सीमा से अधिक है।')
 const validRows=(rows:unknown[]|undefined)=>rows===undefined||Array.isArray(rows)&&rows.every(row=>!!row&&typeof row==='object'&&typeof (row as {id?:unknown}).id==='string'&&(row as {id:string}).id.length>0)
 if(!validRows(data.projects)||!validRows(data.stories)||!validRows(data.prompts)||!validRows(data.qc)||!validRows(data.productionPlans))throw new Error('बैकअप में किसी रिकॉर्ड की ID अमान्य है।')
 let totalBytes=0
 for(const asset of data.assets){if(!asset||typeof asset.id!=='string'||typeof asset.name!=='string'||typeof asset.type!=='string'||!Array.isArray(asset.blobData)||asset.blobData.some(byte=>!Number.isInteger(byte)||byte<0||byte>255)||asset.blobData.length>50*1024*1024)throw new Error('एसेट डेटा अमान्य या बहुत बड़ा है।');totalBytes+=asset.blobData.length;if(totalBytes>100*1024*1024)throw new Error('बैकअप assets कुल 100 MB से बड़े हैं।')}
}
async function persistBackup(data:BackupData){
 validateBackup(data)
 const unique=(rows:Array<{id:string}>|undefined)=>{if(!rows)return;const ids=rows.map(row=>row.id);if(new Set(ids).size!==ids.length)throw new Error('बैकअप में duplicate record ID मिली।')}
 unique(data.projects);unique(data.stories);unique(data.prompts);unique(data.qc);unique(data.productionPlans)
 const projectIds=new Set(data.projects.map(project=>project.id))
 if((data.stories??[]).some(story=>!projectIds.has(story.projectId))||(data.qc??[]).some(record=>!projectIds.has(record.projectId))||(data.productionPlans??[]).some(plan=>!projectIds.has(plan.projectId))||(data.assets??[]).some(asset=>asset.projectId&&!projectIds.has(asset.projectId)))throw new Error('बैकअप में किसी रिकॉर्ड का project link मौजूद नहीं है।')
 const entries:Array<{store:string;record:object}>=[]
 for(const p of data.projects)entries.push({store:PROJECT_STORE,record:p})
 for(const story of data.stories??[])entries.push({store:STORY_STORE,record:story})
 for(const prompt of data.prompts??[])entries.push({store:PROMPT_STORE,record:prompt})
 for(const qc of data.qc??[])entries.push({store:QC_STORE,record:qc})
 for(const plan of data.productionPlans??[])entries.push({store:PRODUCTION_STORE,record:plan})
 for(const asset of data.assets)entries.push({store:ASSET_STORE,record:{id:asset.id,name:asset.name,type:asset.type,blob:new Blob([new Uint8Array(asset.blobData)],{type:asset.type}),updatedAt:asset.updatedAt,projectId:asset.projectId}})
 await writeRecords(entries)
}
export async function importBackup(file:File):Promise<void>{if(file.size>100*1024*1024)throw new Error('JSON बैकअप 100 MB से बड़ा है।');let data:BackupData;try{data=JSON.parse(await file.text()) as BackupData}catch{throw new Error('JSON बैकअप पढ़ा नहीं जा सका।')}await persistBackup(data)}
export async function exportProductionPackage(projectId:string):Promise<Blob>{const project=(await listProjects()).find(p=>p.id===projectId);if(!project)throw new Error('चुना हुआ प्रोजेक्ट नहीं मिला।');const stories=(await listStories()).filter(s=>s.projectId===projectId),allAssets=await listAssets(),assets=allAssets.filter(a=>a.projectId===projectId||a.id==='CH-001-sheet'),productionPlan=(await listProductionPlans()).find(p=>p.projectId===projectId);const manifest={format:'desi-ai-production-package',version:2,createdAt:new Date().toISOString(),project,stories,productionPlan,assets:assets.map(a=>({id:a.id,name:a.name,type:a.type,updatedAt:a.updatedAt,path:'media/'+encodeURIComponent(a.id)+'-'+encodeURIComponent(a.name)}))};const files=[{path:'manifest.json',data:JSON.stringify(manifest,null,2)},{path:'README.txt',data:'Desi AI 3D Video Studio production package. Import this ZIP in the Studio. Media files are stored in media/. No credentials or API keys are included.'}];for(let i=0;i<assets.length;i++)files.push({path:manifest.assets[i].path,data:assets[i].blob} as never);const zip=await createZip(files);if(zip.size>100*1024*1024)throw new Error('Production ZIP 100 MB से बड़ा है; कम media files शामिल करें।');return zip}
export async function importProductionPackage(file:File):Promise<{projects:number;stories:number;assets:number}>{
 const entries=await readZip(file)
 const manifestBytes=entries.get('manifest.json')
 if(!manifestBytes)throw new Error('Production ZIP में manifest.json नहीं मिला।')
 let m:unknown
 try{m=JSON.parse(new TextDecoder().decode(manifestBytes))}catch{throw new Error('Production package manifest अमान्य है।')}
 const data=m as {format?:string;version?:number;project?:StudioProject;stories?:StoryDocument[];productionPlan?:ProductionPlan;assets?:Array<{id:string;name:string;type:string;updatedAt:string;path:string}>}
 if(data.format!=='desi-ai-production-package'||![1,2].includes(data.version??0)||!data.project?.id||!Array.isArray(data.stories)||!Array.isArray(data.assets))throw new Error('Production package का schema समर्थित नहीं है।')
 if(data.stories.length>1000||data.assets.length>2000)throw new Error('पैकेज में रिकॉर्ड की संख्या सीमा से अधिक है।')
 if(data.stories.some(story=>!story?.id||story.projectId!==data.project?.id))throw new Error('पैकेज में किसी कहानी का project link अमान्य है।')
 if(data.productionPlan&&data.productionPlan.projectId!==data.project.id)throw new Error('Production plan का project link अमान्य है।');if(data.productionPlan){const check=validateProductionPlan(data.productionPlan,data.project.parts);if(!check.valid)throw new Error('Production plan अमान्य है: '+check.errors.join(' '))}
 const pending:StoredAsset[]=[]
 const seen=new Set<string>(),assetIds=new Set<string>(),storyIds=new Set<string>()
 for(const story of data.stories){if(storyIds.has(story.id))throw new Error('पैकेज में duplicate story ID मिली।');storyIds.add(story.id)}
 for(const meta of data.assets){
  if(!meta||typeof meta.id!=='string'||typeof meta.name!=='string'||typeof meta.type!=='string'||typeof meta.path!=='string'||!meta.path.startsWith('media/')||seen.has(meta.path))throw new Error('Asset metadata या path अमान्य है。')
  seen.add(meta.path);if(assetIds.has(meta.id))throw new Error('पैकेज में duplicate asset ID मिली।');assetIds.add(meta.id)
  const bytes=entries.get(meta.path)
  if(!bytes)throw new Error('पैकेज में एक media file गायब है।')
  if(bytes.length>50*1024*1024)throw new Error('एक media asset 50 MB से बड़ा है।')
  pending.push({id:meta.id,name:meta.name,type:meta.type,updatedAt:meta.updatedAt,projectId:data.project.id,blob:new Blob([bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength) as ArrayBuffer],{type:meta.type})})
 }
 const writes:Array<{store:string;record:object}>=[{store:PROJECT_STORE,record:data.project}]
 for(const story of data.stories)writes.push({store:STORY_STORE,record:story})
 if(data.productionPlan)writes.push({store:PRODUCTION_STORE,record:data.productionPlan})
 for(const asset of pending)writes.push({store:ASSET_STORE,record:asset})
 await writeRecords(writes)
 return {projects:1,stories:data.stories.length,assets:pending.length}
}
