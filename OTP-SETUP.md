# JUFRA Manyama password + email OTP login

The website is connected to the deployed Supabase Edge Functions:

- `begin-login` validates the email/password, checks the active profile and selected portal role, creates a six-digit OTP challenge and sends the code through Resend.
- `verify-login` verifies and atomically consumes the OTP challenge, rechecks the authenticated user and active profile, then returns the Supabase session or a one-time mandatory-password-change token.

The browser sends only the Supabase publishable key. The service-role key, Resend key and OTP HMAC secret must remain in Supabase Edge Function secrets.

## Supabase project

Project ref: `ahxgpqfmfeojvrkdnrtp`

- `https://ahxgpqfmfeojvrkdnrtp.supabase.co/functions/v1/begin-login`
- `https://ahxgpqfmfeojvrkdnrtp.supabase.co/functions/v1/verify-login`

## Required Edge Function secrets

- `SUPABASE_URL` (Supabase-provided)
- `SUPABASE_ANON_KEY` (Supabase-provided)
- `SUPABASE_SERVICE_ROLE_KEY` (Supabase-provided; server only)
- `SESSION_ENCRYPTION_KEY` (random 32-byte key stored only in Supabase)
- `RESEND_API_KEY`
- `OTP_FROM_EMAIL` = `JUFRA Manyama <noreply@auth.andrewselectronics.info>`
- `OTP_HMAC_SECRET` (random secret stored only in Supabase)

Do not add secret values to `app.js`, `index.html`, Netlify files or any public repository. Never share service-role, Resend or OTP secret values in chat.

## Database role mapping

- Member → `member`
- Chairperson (Minister) → `minister`
- Vice Chairperson → `vice_chairperson` (legacy databases may store `vice_minister`)
- Secretary → `secretary`
- Treasurer → `treasurer`
- Teacher / Formator → `teacher_formator` (legacy databases may store `teacher_formater`)

## Deploy and test

Deploy the updated `begin-login` and `verify-login` sources in this archive. `begin-login` accepts both legacy and current role labels; `verify-login` performs the corrected challenge-owner lookup and atomic one-time OTP claim. Apply `otp-login-hardening-migration.sql` first. Do not rerun the original OTP table migration. Deploy the website folder to Netlify, then test with an active account: enter email/password, receive the six-digit code, submit it, and confirm the correct role workspace opens.

Successful authentication does not mean every dashboard menu is implemented. The website displays live data only for connected modules with authorised database access; other modules show a clear unavailable message rather than demo records.

## Updated OTP hardening

Apply `supabase/otp-login-hardening-migration.sql` once after the original OTP migration. It adds `jufra_claim_login_otp`, a service-role-only atomic claim that prevents two simultaneous submissions from consuming the same OTP challenge. Deploy the updated `verify-login` Edge Function from this ZIP after applying that migration.
