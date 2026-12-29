# AI provider integration contract

## Current state

The browser-only Vite/React application has no verified authenticated server API for AI requests. The TypeScript contract in `src/domain/aiGenerationContract.ts` defines the request and response boundary only. It does not call a provider.

The zero-cost backend foundation in `src/server/aiRuntimePolicy.ts` is a fail-closed policy gate, not an HTTP route, authentication implementation, durable rate limiter, budget ledger, or provider adapter. With `billingMode: 'disabled'`, it blocks all provider calls, including providers that advertise a free tier.

## Required request flow

1. The browser submits a bounded task, provider ID, optional model ID, instruction, and record IDs. It must never submit a provider secret.
2. A server-side Vercel Function authenticates the user and checks request origin/CSRF protections before accepting work.
3. The function checks provider configuration, per-user rate limits, request size, output-token ceiling, and an explicit spend/budget ceiling using durable shared storage.
4. The function reads provider keys from server-only environment variables. Never expose them through Vite `VITE_*` variables, localStorage, IndexedDB, client bundles, logs, or error responses.
5. A provider adapter calls only the explicitly selected and configured provider/model, applies a timeout, and returns a typed result or typed error. Do not silently fail over to another provider.
6. The client displays the draft for user review. It must not overwrite approved story/scene content without explicit user confirmation; saving creates a new version-history snapshot.

## Provider-neutral endpoint shape

- Request: `AiGenerationRequest`
- Success: `{ ok: true, result: AiGenerationResult }`
- Failure: `{ ok: false, error: AiGenerationError }`
- Suggested route: `POST /api/ai/generate`

Do not expose the route until real authentication, CSRF/origin checks, durable rate limiting, durable budget accounting, server-only secret storage, and provider adapters are implemented and tested.

## Zero-cost policy selected

- Billing mode is `disabled`.
- Monthly budget is ₹0.
- All live provider calls remain blocked.
- No free-tier claim is trusted until provider/model terms and account eligibility are verified.
- No key, paid request, credit purchase, or billing setting is created or changed.

## Explicit non-goals until separate approval

- No provider API key creation or collection in chat.
- No paid request, AI Gateway credit purchase, or spend-enabled provider call.
- No automatic Vercel production deployment or production environment change.
- No claim that Google Flow/Veo video generation is available through an API until the current official integration is verified and tested.
- No automatic submission to external AI websites or browser automation.

## Release gates

- Implement real user authentication and CSRF/origin protections.
- Add durable per-user rate limits and atomic budget accounting; in-memory counters are not sufficient on serverless instances.
- Add server-side provider adapters for the multi-provider registry, without silent fallback.
- Test auth, request limits, rate limiting, budget ceiling, provider timeout, and secret redaction.
- Confirm exact models, free-tier limits, and billing behavior from current official provider terms.
- Run a live request only after the account owner explicitly approves any possible cost.
- Keep credentials in server-only environment variables and test preview/production environment separation.
