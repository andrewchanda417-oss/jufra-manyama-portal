# JUFRA Member Account Linking and Temporary Password Update

## Included
- Member Register access for Minister, Vice Minister and Secretary (existing role rules retained for other actions).
- Minister can link or create an account for an active unlinked membership.
- Minister and Vice Minister can issue or reissue a temporary password for any active linked member account.
- The temporary password is returned once to the authorised leader, expires after 24 hours, and is invalidated after successful password + email OTP verification.
- The member must set a permanent password before portal access.
- Existing Send / Resend Account Setup Email and Activate Manually controls remain available.
- Password issue actions are recorded in `jufra_member_password_audit`.

## Deploy/update
1. Replace the existing `issue-member-temp-password` Edge Function with the updated `supabase/functions/issue-member-temp-password/index.ts`.
2. Replace the existing `verify-login` Edge Function with the updated `supabase/functions/verify-login/index.ts`.
3. Deploy both functions. Keep Verify JWT enabled if that is the current project setting; `verify-login` itself uses the OTP challenge and does not require a user session. If Verify JWT blocks unauthenticated OTP verification, disable platform JWT verification for `verify-login` only, as it authenticates the challenge internally.
4. Upload the contents of `jufra-manyama-portal` to Netlify after both functions deploy.

No new SQL migration is included; this uses the existing `jufra_member_password_audit` and `jufra_password_change_tokens` tables from the existing password-management migration.
