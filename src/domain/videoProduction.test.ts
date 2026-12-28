import { describe, expect, it } from 'vitest'
import { createProductionPlan, validateProductionPlan } from './videoProduction'
import type { ProductionPart } from './projectRules'
const parts: ProductionPart[] = Array.from({length:6},(_,i)=>({id:'p'+i,sequenceNumber:i+1,durationSeconds:8}))
describe('production plan',()=>{
 it('creates one clip per project part and preserves 48-second duration',()=>{const plan=createProductionPlan('project-1',parts);expect(plan.clips).toHaveLength(6);expect(validateProductionPlan(plan,parts).totalDurationSeconds).toBe(48);expect(validateProductionPlan(plan,parts).valid).toBe(true)})
 it('keeps clip metadata when project plan is regenerated',()=>{const first=createProductionPlan('project-1',parts);first.clips[0].toolName='Google Flow';const next=createProductionPlan('project-1',parts,first);expect(next.clips[0].toolName).toBe('Google Flow')})
 it('rejects approved clip without a source file',()=>{const plan=createProductionPlan('project-1',parts);plan.clips[0].status='approved';expect(validateProductionPlan(plan,parts).valid).toBe(false)})
 it('rejects a clip duration that differs from its project part',()=>{const plan=createProductionPlan('project-1',parts);plan.clips[0].durationSeconds=9;expect(validateProductionPlan(plan,parts).valid).toBe(false)})
})
