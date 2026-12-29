import { describe, expect, it } from 'vitest'
import { authorizeAiRuntimeRequest, type AiRuntimePolicy } from './aiRuntimePolicy'

const basePolicy: AiRuntimePolicy = {
  billingMode: 'disabled',
  monthlyBudgetInr: 0,
  monthlySpendInr: 0,
  estimatedRequestCostInr: 0,
  providerEnabled: true,
  authenticated: true,
  requestCountInWindow: 0,
  maxRequestsPerWindow: 10,
}

describe('multi-provider zero-cost runtime guardrails', () => {
  it('blocks every provider call while billing is disabled', () => {
    for (const provider of ['openai', 'google', 'anthropic', 'xai', 'custom'] as const) {
      expect(authorizeAiRuntimeRequest(provider, basePolicy)).toEqual({
        allowed: false, code: 'billing_disabled',
      })
    }
  })
  it('requires authentication before provider execution', () => {
    expect(authorizeAiRuntimeRequest('google', { ...basePolicy, authenticated: false }))
      .toEqual({ allowed: false, code: 'unauthorized' })
  })
  it('fails closed when a provider is not configured', () => {
    expect(authorizeAiRuntimeRequest('google', { ...basePolicy, providerEnabled: false }))
      .toEqual({ allowed: false, code: 'provider_not_configured' })
  })
  it('enforces request limits before provider execution', () => {
    expect(authorizeAiRuntimeRequest('google', {
      ...basePolicy, billingMode: 'free_only', requestCountInWindow: 10,
    })).toEqual({ allowed: false, code: 'rate_limited' })
  })
  it('enforces the monthly budget without allowing an overrun', () => {
    expect(authorizeAiRuntimeRequest('google', {
      ...basePolicy, billingMode: 'paid_with_cap', monthlyBudgetInr: 5,
      monthlySpendInr: 4.5, estimatedRequestCostInr: 0.6,
    })).toEqual({ allowed: false, code: 'budget_exceeded' })
  })
  it('allows only zero-estimate calls in free-only mode', () => {
    expect(authorizeAiRuntimeRequest('google', { ...basePolicy, billingMode: 'free_only' }))
      .toEqual({ allowed: true, provider: 'google' })
    expect(authorizeAiRuntimeRequest('google', {
      ...basePolicy, billingMode: 'free_only', estimatedRequestCostInr: 0.01,
    })).toEqual({ allowed: false, code: 'budget_exceeded' })
  })
  it('rejects malformed policy values', () => {
    expect(authorizeAiRuntimeRequest('google', {
      ...basePolicy, monthlyBudgetInr: Number.NaN,
    })).toEqual({ allowed: false, code: 'invalid_policy' })
  })
})
