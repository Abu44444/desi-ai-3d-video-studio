import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { createProductionPlan } from './videoProduction'
import type { ProductionPart } from './projectRules'
import { listAssets, listProductionPlans, saveClipUpload, type StoredAsset } from './storage'

const parts:ProductionPart[]=[{id:'part-1',sequenceNumber:1,durationSeconds:8}]

describe('atomic clip upload persistence',()=>{
 it('persists the uploaded video asset and updated clip metadata together',async()=>{
  const projectId='clip-upload-'+crypto.randomUUID()
  const plan=createProductionPlan(projectId,parts)
  const clip=plan.clips[0]
  const file=new Blob(['video-test-data'],{type:'video/mp4'})
  const updatedAt=new Date().toISOString()
  const asset:StoredAsset={id:'clip-'+clip.id,name:'scene-01.mp4',type:'video/mp4',blob:file,updatedAt,projectId}
  const updatedPlan={...plan,clips:plan.clips.map(item=>item.id===clip.id?{...item,sourceFileName:'scene-01.mp4',status:'generated' as const}:item),updatedAt}

  await saveClipUpload(asset,updatedPlan)

  const [assets,plans]=await Promise.all([listAssets(),listProductionPlans()])
  const savedAsset=assets.find(item=>item.id===asset.id)
  const savedPlan=plans.find(item=>item.id===plan.id)
  expect(savedAsset?.name).toBe('scene-01.mp4')
  expect(savedAsset?.projectId).toBe(projectId)
  expect(savedAsset?.blob.size).toBe(15)
  expect(savedPlan?.clips[0].sourceFileName).toBe('scene-01.mp4')
  expect(savedPlan?.clips[0].status).toBe('generated')
 })

 it('updates an existing clip asset and production plan on re-upload',async()=>{
  const projectId='clip-reupload-'+crypto.randomUUID()
  const plan=createProductionPlan(projectId,parts)
  const clip=plan.clips[0]
  const makeAsset=(name:string,content:string):StoredAsset=>({id:'clip-'+clip.id,name,type:'video/mp4',blob:new Blob([content],{type:'video/mp4'}),updatedAt:new Date().toISOString(),projectId})
  const first={...plan,clips:plan.clips.map(item=>({...item,sourceFileName:'old.mp4',status:'generated' as const}))}
  await saveClipUpload(makeAsset('old.mp4','old'),first)
  const second={...plan,clips:plan.clips.map(item=>({...item,sourceFileName:'new.mp4',status:'generated' as const}))}
  await saveClipUpload(makeAsset('new.mp4','new'),second)

  const [assets,plans]=await Promise.all([listAssets(),listProductionPlans()])
  expect(assets.filter(item=>item.id==='clip-'+clip.id)).toHaveLength(1)
  expect(assets.find(item=>item.id==='clip-'+clip.id)?.name).toBe('new.mp4')
  expect(plans.find(item=>item.id===plan.id)?.clips[0].sourceFileName).toBe('new.mp4')
 })
 it('rolls back the asset write if the production plan write is invalid',async()=>{
  const projectId='clip-rollback-'+crypto.randomUUID()
  const plan=createProductionPlan(projectId,parts)
  const clip=plan.clips[0]
  const asset:StoredAsset={id:'clip-'+clip.id,name:'must-not-persist.mp4',type:'video/mp4',blob:new Blob(['rollback'],{type:'video/mp4'}),updatedAt:new Date().toISOString(),projectId}
  const invalidPlan={...plan,id:undefined as unknown as string}

  await expect(saveClipUpload(asset,invalidPlan)).rejects.toBeTruthy()

  const assets=await listAssets()
  expect(assets.some(item=>item.id===asset.id)).toBe(false)
 })

})
