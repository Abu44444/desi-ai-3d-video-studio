# Private two-account Supabase authentication

## Access policy
- The Studio UI is gated behind successful server verification.
- Only exactly two distinct email addresses configured in server-only `AUTH_ALLOWED_EMAILS` can enter.
- Email matching is trimmed and case-insensitive.
- The public client has sign-in only; there is no signup control or signup request.
- An authenticated Supabase user outside the allowlist receives HTTP 403. Missing or malformed allowlist configuration fails closed with HTTP 503.
- The allowlist is enforced by the server after Supabase remotely validates the bearer token. A browser-side check is not used as the security boundary.

## Vercel environment variables
Client build-time public settings:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` (public anon or publishable key only)

Server-only settings:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` (public anon/publishable key used as the Auth API key; never a service-role key)
- `APP_ORIGIN` (exact deployed app origin)
- `AUTH_ALLOWED_EMAILS` (exactly two comma-separated email addresses; never prefix with `VITE_`)

Do not put credentials or allowlist values in source control, chat, or browser-visible variables. No environment settings are changed by this PR.

## Session and data limitations
The verified login state currently lives only in React memory. Refreshing requires login again. Sign-out clears the UI state only; it does not revoke the Supabase token. The app's project/story/media data remains in browser IndexedDB, not Supabase. This PR does not migrate data or add database tables/RLS. A private login gate is not yet a complete server-side data authorization layer because app data is local to the browser.

## Deployment and Supabase checklist
1. Add the two intended user accounts manually in Supabase Auth (admin-created accounts only); keep public signups disabled in Supabase Auth settings.
2. Configure the environment variables in Vercel Preview only after explicit user approval.
3. Put the two exact emails in server-only `AUTH_ALLOWED_EMAILS`.
4. Verify both allowed accounts can enter and a third test account is denied with 403.
5. Keep provider calls blocked and AI budget at ₹0. Do not configure production or public deployment until separately approved.
