# Supabase authentication foundation

## What this change provides

- A Vercel Node function at `GET /api/auth/session`.
- The function accepts a Supabase access token in the `Authorization: Bearer` header and asks Supabase Auth's `/auth/v1/user` endpoint to verify it.
- The API returns only the verified user ID. It never trusts locally decoded JWT claims.
- Invalid tokens return 401. Missing server configuration and upstream failures return 503 (fail closed).
- Browser origins are restricted to the exact `APP_ORIGIN` value when an Origin header is present.
- Responses use `Cache-Control: no-store`; tokens and user email are not returned or logged.

## Required Vercel environment variables

Set these server-side values in the intended Vercel environment before testing:
- `SUPABASE_URL`: the project's HTTPS URL.
- `SUPABASE_ANON_KEY`: the project's public anon/publishable key. This is not a service-role key.
- `APP_ORIGIN`: the exact browser origin, such as the approved preview or production origin.

Do not add any of these values to `VITE_*` variables, source control, chat, or client storage. Never configure a service-role key for this endpoint.

## Current limits

This is the server-side token-verification foundation, not a complete sign-in UI or account lifecycle. A user must obtain an access token through a separately configured Supabase Auth client. No Supabase project is provisioned by this code, no credentials are created, and no Vercel environment is changed.

This endpoint does not yet protect AI generation because there is no AI API route. It also does not implement durable per-user rate limits, usage storage, password reset, email verification UX, or account management. Keep all provider calls disabled and the budget at ₹0 until those controls are implemented and tested.

## Manual setup and verification gate

1. Create/approve the Supabase project and enable the desired sign-in method.
2. Add the three environment variables to a non-production Vercel Preview environment only after explicit approval.
3. Obtain a real access token through Supabase Auth and call `GET /api/auth/session`.
4. Verify a valid token returns only a user ID; expired/invalid tokens return 401; absent configuration returns 503; wrong Origin returns 403.
5. Do not enable provider adapters or paid billing as part of authentication setup.
