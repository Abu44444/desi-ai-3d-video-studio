import type { AiProviderId } from '../domain/aiGenerationContract'

export type AiBillingMode = 'disabled' | 'free_only' | 'paid_with_cap'

export type AiRuntimePolicy = {
  billingMode: AiBillingMode
  monthlyBudgetInr: number
  monthlySpendInr: number
  estimatedRequestCostInr: number
  providerEnabled: boolean
  authenticated: boolean
  requestCountInWindow: number
  maxRequestsPerWindow: number
}

export type AiRuntimeDecision =
  | { allowed: true; provider: AiProviderId }
  | { allowed: false; code: 'unauthorized' | 'provider_not_configured' | 'billing_disabled' | 'budget_exceeded' | 'rate_limited' | 'invalid_policy' }

/**
 * Fail-closed policy gate. Call only on the server, after authentication and
 * after reading spend/rate counters from a durable shared store.
 * This function does not call a provider or persist usage.
 */
export function authorizeAiRuntimeRequest(
  provider: AiProviderId,
  policy: AiRuntimePolicy,
): AiRuntimeDecision {
  const numericValues = [
    policy.monthlyBudgetInr,
    policy.monthlySpendInr,
    policy.estimatedRequestCostInr,
    policy.requestCountInWindow,
    policy.maxRequestsPerWindow,
  ]
  if (
    numericValues.some((value) => !Number.isFinite(value) || value < 0) ||
    !Number.isInteger(policy.requestCountInWindow) ||
    !Number.isInteger(policy.maxRequestsPerWindow)
  ) return { allowed: false, code: 'invalid_policy' }

  if (!policy.authenticated) return { allowed: false, code: 'unauthorized' }
  if (!policy.providerEnabled) return { allowed: false, code: 'provider_not_configured' }
  if (policy.requestCountInWindow >= policy.maxRequestsPerWindow) {
    return { allowed: false, code: 'rate_limited' }
  }
  if (policy.billingMode === 'disabled') {
    return { allowed: false, code: 'billing_disabled' }
  }
  if (policy.billingMode === 'paid_with_cap') {
    if (policy.monthlyBudgetInr <= 0 ||
      policy.monthlySpendInr + policy.estimatedRequestCostInr > policy.monthlyBudgetInr) {
      return { allowed: false, code: 'budget_exceeded' }
    }
  }
  if (policy.billingMode === 'free_only' && policy.estimatedRequestCostInr > 0) {
    return { allowed: false, code: 'budget_exceeded' }
  }
  return { allowed: true, provider }
}
