export const AI_PROVIDER_IDS = ['openai', 'google', 'anthropic', 'xai', 'custom'] as const
export type AiProviderId = typeof AI_PROVIDER_IDS[number]
export type AiTask = 'story' | 'scene' | 'prompt' | 'quality_review'

export type AiGenerationRequest = {
  task: AiTask
  provider: AiProviderId
  model?: string
  instruction: string
  projectId?: string
  storyId?: string
  sceneId?: string
  maxOutputTokens?: number
}

export type AiUsage = {
  inputTokens?: number
  outputTokens?: number
  estimatedCost?: number
  currency?: string
}

export type AiGenerationResult = {
  requestId: string
  provider: AiProviderId
  model: string
  output: string
  usage?: AiUsage
}

export type AiGenerationErrorCode =
  | 'invalid_request'
  | 'unauthorized'
  | 'provider_not_configured'
  | 'rate_limited'
  | 'budget_exceeded'
  | 'provider_unavailable'
  | 'timeout'

export type AiGenerationError = {
  code: AiGenerationErrorCode
  message: string
  retryable: boolean
}

export type AiGenerationResponse =
  | { ok: true; result: AiGenerationResult }
  | { ok: false; error: AiGenerationError }

const supportedTasks = new Set<AiTask>(['story', 'scene', 'prompt', 'quality_review'])
const supportedProviders = new Set<string>(AI_PROVIDER_IDS)

/** Validates only public request data. Provider credentials must never be part of this shape. */
export function validateAiGenerationRequest(value: unknown): string[] {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return ['Request must be an object.']
  const input = value as Record<string, unknown>
  const errors: string[] = []
  if (typeof input.task !== 'string' || !supportedTasks.has(input.task as AiTask)) errors.push('Unsupported AI task.')
  if (typeof input.provider !== 'string' || !supportedProviders.has(input.provider)) errors.push('Unsupported AI provider.')
  if (typeof input.instruction !== 'string' || !input.instruction.trim()) errors.push('Instruction is required.')
  else if (input.instruction.length > 12000) errors.push('Instruction exceeds the 12,000 character limit.')
  if (input.model !== undefined && (typeof input.model !== 'string' || !input.model.trim() || input.model.length > 160)) errors.push('Model must be a non-empty string up to 160 characters.')
  if (input.maxOutputTokens !== undefined && (!Number.isInteger(input.maxOutputTokens) || Number(input.maxOutputTokens) < 1 || Number(input.maxOutputTokens) > 8192)) errors.push('maxOutputTokens must be an integer between 1 and 8192.')
  for (const key of ['projectId', 'storyId', 'sceneId'] as const) {
    if (input[key] !== undefined && (typeof input[key] !== 'string' || !input[key].trim() || input[key].length > 128)) errors.push(key + ' must be a non-empty string up to 128 characters.')
  }
  for (const key of Object.keys(input)) {
    if (/^(?:api[_-]?key|secret|access[_-]?token|credential|password|provider[_-]?key)$/i.test(key)) errors.push('Credentials are not accepted in browser requests.')
  }
  if (input.task === 'scene' && !input.sceneId) errors.push('Scene tasks require a sceneId.')
  return errors
}
