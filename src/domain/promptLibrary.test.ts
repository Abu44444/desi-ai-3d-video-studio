import {describe,it,expect} from 'vitest'
import {starterPrompts,validatePrompt} from './promptLibrary'
describe('prompt library',()=>{it('ships reusable starter prompts',()=>expect(starterPrompts.length).toBeGreaterThanOrEqual(5));it('requires title and body',()=>expect(validatePrompt({title:' ',body:''}).valid).toBe(false));it('accepts a complete prompt',()=>expect(validatePrompt({title:'Shot',body:'Vertical 9:16 shot'}).valid).toBe(true))})
