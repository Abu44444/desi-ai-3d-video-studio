import { describe, expect, it } from 'vitest'
import { applySceneEditCommand, applyStoryEditCommand, generateBulkStoryDrafts } from './storyAssistant'
import type { StudioProject } from './storage'
const project = {id:'p1',title:'Gattu',episode:'1',status:'planning',notes:'',parts:Array.from({length:6},(_,i)=>({id:'part'+i,sequenceNumber:i+1,durationSeconds:8})),updatedAt:'2026-01-01'} as StudioProject
const story = generateBulkStoryDrafts('मोहल्ले में मजेदार गड़बड़',project.id,project.parts,5)[0]
describe('story assistant',()=>{
 it('creates exactly five complete linked story drafts',()=>{
  const drafts=generateBulkStoryDrafts('एक मजेदार गलतफहमी',project.id,project.parts,5)
  expect(drafts).toHaveLength(5)
  expect(new Set(drafts.map(item=>item.title)).size).toBe(5)
  expect(drafts.every(item=>item.projectId===project.id&&item.scenes.length===6&&item.script.includes('DIALOGUE:')&&item.punchline.length>0)).toBe(true)
 })
 it('creates ten drafts when requested',()=>expect(generateBulkStoryDrafts('idea',project.id,project.parts,10)).toHaveLength(10))
 it('rejects empty ideas and missing projects',()=>{
  expect(()=>generateBulkStoryDrafts(' ',project.id,project.parts,5)).toThrow()
  expect(()=>generateBulkStoryDrafts('idea','',project.parts,5)).toThrow()
 })
 it('applies an explicit field edit without changing other story fields',()=>{
  const edited=applyStoryEditCommand(story,'पंचलाइन बदलो अब तो बात बन गई!')
  expect(edited?.punchline).toBe('अब तो बात बन गई!')
  expect(edited?.script).toBe(story.script)
 })
 it('edits only the requested scene field',()=>{
  const edited=applySceneEditCommand(story,'सीन 2 का डायलॉग बदलो: अब सबूत दिखाओ!')
  expect(edited?.scenes[1].dialogue).toBe('अब सबूत दिखाओ!')
  expect(edited?.scenes[0].dialogue).toBe(story.scenes[0].dialogue)
  expect(edited?.scenes[1].action).toBe(story.scenes[1].action)
 })
 it('does not guess when a scene number is missing or unsupported',()=>{
  expect(applySceneEditCommand(story,'सीन 20 का डायलॉग बदलो: नमस्ते')).toBeNull()
  expect(applySceneEditCommand(story,'सीन 2 बेहतर करो')).toBeNull()
 })
 it('returns null for ambiguous or unsupported edit requests',()=>expect(applyStoryEditCommand(story,'कहानी और बेहतर कर दो')).toBeNull())
})
