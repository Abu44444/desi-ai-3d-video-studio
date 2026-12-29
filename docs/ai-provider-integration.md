# AI provider integration contract

## Current state

This repository has a browser-only Vite/React application and does not currently have a verified authenticated server API for AI requests. The TypeScript contract in `src/domain/aiGenerationContract.ts` defines the request and response boundary only. It does not call a provider and does not claim that generation is enabled.

## Required request flow

1. The browser submits a bounded task, provider ID, optional model ID, instruction, and record IDs. It must never submit a provider secret.
2. A future server-side Vercel Function authenticates the user and checks request origin/CSRF protections before accepting work.
3. The function checks provider configuration, per-user rate limits, request size, output-token ceiling, and an explicit spend/budget ceiling.
4. The function reads the provider key from server-only environment variables. Never expose it through Vite `VITE_*` variables, localStorage, IndexedDB, client bundles, logs, or error responses.
5. The function calls only the configured provider/model, applies a timeout, and returns a typed result or typed error.
6. The client displays the draft for user review. It must not overwrite approved story/scene content without explicit user confirmation; saving creates a new version-history snapshot.

## Provider-neutral endpoint shape

- Request: `AiGenerationRequest`
- Success: `{ ok: true, result: AiGenerationResult }`
- Failure: `{ ok: false, error: AiGenerationError }`

Suggested future route: `POST /api/ai/generate`. Do not expose it publicly until authentication, rate limiting, spend limits, and server-side secret storage are implemented and tested.

## Explicit non-goals until approval

- No provider API key creation or collection in chat.
- No paid request, AI Gateway credit purchase, or spend-enabled provider call.
- No automatic Vercel production deployment or production environment change.
- No claim that Google Flow/Veo video generation is available through an API until the current official integration is verified and tested.
- No automatic submission to external AI websites or browser automation.

## Release gates

- Add authenticated server route and tests for auth, CSRF/origin, request limits, rate limiting, budget ceiling, provider timeout, and secret redaction.
- Confirm the chosen provider and exact model from its current official model catalog.
- Confirm free-tier limits and billing behavior from current provider terms; never infer "free" from a model name.
- Run a single live request only after the user approves the provider and any possible cost.
- Keep provider credentials in server-only environment variables and test preview/production environment separation.
