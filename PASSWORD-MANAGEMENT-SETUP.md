# JUFRA Manyama: Minister-issued temporary passwords

This package adds the server-side workflow used by the Minister's Member Register. The browser never receives the Supabase service-role key.

## 1. Apply the SQL migration

Open the Supabase SQL Editor for project `ahxgpqfmfeojvrkdnrtp` and run `supabase/member-password-management-migration.sql`. It creates a private, one-time password-change token table and a Minister-readable audit table. The token table has no client read/write policies; only the Edge Functions' service role can access it.

## 2. Deploy the Edge Functions

Deploy these function folders from this project: `verify-login`, `issue-member-temp-password`, and `complete-password-change`. The `begin-login` function remains part of the existing OTP flow.

The package's `supabase/config.toml` sets the new functions to `verify_jwt = false` because each endpoint performs its own verification: `issue-member-temp-password` validates the caller's bearer token and active Minister profile; `complete-password-change` validates a short-lived, one-time opaque token created only after OTP verification.

## 3. Required Supabase secrets

The functions use the Supabase-provided `SUPABASE_URL`, `SUPABASE_ANON_KEY` (or publishable-key equivalent), and server-only service-role secret (`SUPABASE_SERVICE_ROLE_KEY` or the project's supported secret-key equivalent). The existing `verify-login` function also requires the already-configured `OTP_HMAC_SECRET` and `SESSION_ENCRYPTION_KEY`. Never place service-role credentials in the website files.

## 4. Behaviour and safeguards

- Only an active profile with role `minister` can issue a temporary password.
- The target must have an active, non-archived member record linked to the profile.
- The temporary password is generated server-side and returned once to the Minister. Its value is never written to audit logs.
- The member must pass email OTP verification, then choose a new password of at least 12 characters. The password-change token is valid for 15 minutes and can be used once.
- The password-change token is stored only as a SHA-256 hash, expires after 15 minutes and can be used once. The temporary password itself does not have a 24-hour expiry in this implementation; do not describe it as expiring after 24 hours.
- Successful password change clears `profiles.must_change_password`.
- The linked auth account and historical member records are not deleted by archiving.

## 5. Important deployment note

These are source files only. They are not deployed to Supabase by creating or downloading this ZIP. Deploy the Edge Functions after applying the SQL migration, then deploy the website folder to Netlify. Test with a non-critical test member account before using the workflow for real accounts.
