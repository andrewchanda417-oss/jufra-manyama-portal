# JUFRA Member Account Activation Update

This update adds the front-end activation flow to the supplied portal source.

## Minister dashboard

In the Minister's Member Register, open an active member with a linked profile. The record now offers:

- **Send / Resend Account Setup Email** — sends a one-time activation code to the registered email address. Sending a fresh invitation invalidates an older unused code.
- **Activate Manually** — generates a one-time code for the Minister to hand to the member privately.

The member creates their own password. The Minister does not see or set that password.

## Member activation

From the portal sign-in modal, choose **Activate your account**. The member enters their membership number, the 8-digit code and a new password twice. Passwords must be at least 12 characters.

## Supabase functions

The source for `begin-member-activation` and `complete-member-activation` is included under `supabase/functions/`.

- `begin-member-activation`: JWT verification enabled; the function also verifies the signed-in active Minister role.
- `complete-member-activation`: JWT verification disabled because the member is not signed in yet. It accepts only a membership number, one-time code and new password; the code is hashed at rest, expires after 24 hours and is single-use with a five-attempt limit.

Required Supabase secrets: `SUPABASE_URL`, service role key, publishable/anon key, `OTP_HMAC_SECRET`, `RESEND_API_KEY`, and `OTP_FROM_EMAIL` (if using a sender other than the existing default).

## Deployment

1. Push the updated project files to the connected GitHub repository.
2. Wait for the Netlify deployment to finish.
3. Deploy both Edge Functions from the included source folders (or confirm the dashboard-deployed versions match these files).
4. Confirm the Supabase function settings match `supabase/config.toml`.
5. Test using a non-production test member before issuing real invitations.

The uploaded source archive had a missing closing brace at the end of `renderMemberQuizTaking()`. This update restores the function boundary so subsequent dashboard and community functions remain top-level. `node --check app.js` passes after the repair.
