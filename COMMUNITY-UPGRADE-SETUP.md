# JUFRA Manyama — Community Upgrade Setup

This release adds the Member Directory, profile photographs and privacy controls, real-time chat channels, media sharing, 24-hour Stories, notification preferences, community notifications, moderation, temporary community restrictions, Minister leadership-role administration and administrative logs.

## Before applying

- Take a Supabase database backup.
- Confirm that the previously applied `member-register-safe-management.sql` and `member-password-management-migration.sql` are already installed. They were applied during the earlier setup; do not rerun them just for this release.
- The original `otp-login-migration.sql` has already been applied. Do not rerun it.

## 1. Apply the OTP hardening migration

In Supabase Dashboard → SQL Editor, run:

`supabase/otp-login-hardening-migration.sql`

This creates `jufra_claim_login_otp(uuid)`, a service-role-only atomic OTP challenge claim. It does not recreate or modify the existing OTP challenge table.

## 2. Apply the community upgrade migration

In the same SQL Editor, run the complete file:

`supabase/jufra-community-upgrade-migration.sql`

It is additive and creates or extends the JUFRA community tables, safe profile and role-management RPCs, RLS policies, notification triggers and preferences, five default channels, private media bucket and Realtime publication entries. It retains existing chat messages and text statuses if those basic tables already exist.

The five default channels are:

- General Chat
- Prayer Requests
- Announcements (posting is Minister-only)
- Formation & Learning
- Events & Activities

The migration also creates the private `jufra-community-media` Storage bucket. Active portal users can only upload into their own user folder; reading is limited to media referenced by visible community content or a profile photo.

## 3. Deploy the updated Edge Functions

Deploy these source folders from this ZIP to the existing Supabase project:

- `supabase/functions/begin-login`
- `supabase/functions/verify-login`
- `supabase/functions/issue-member-temp-password`
- `supabase/functions/complete-password-change`

`begin-login` is updated to accept both supported role-label variants and store the actual verified profile role in the OTP challenge. Keep `verify_jwt = false` for these endpoints as configured in `supabase/config.toml`; each endpoint performs its own verification or token validation.

Required secrets remain in Supabase Edge Function secrets only:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` or the supported publishable-key equivalent
- `SUPABASE_SERVICE_ROLE_KEY` or the supported service-role secret-key equivalent
- `OTP_HMAC_SECRET`
- `SESSION_ENCRYPTION_KEY`
- `RESEND_API_KEY`
- `OTP_FROM_EMAIL`

Never put service-role keys, OTP secrets or Resend API keys in the website files or share them in chat.

## 4. Configure email-change redirects

In Supabase Authentication → URL Configuration, add your live Netlify site URL to the allowed Redirect URLs. Members can request an email change from My Profile; Supabase confirms the new address before the profile email is synchronised.

## 5. Deploy the website

Upload the contents of the `jufra-manyama-portal` folder to the existing Netlify site. Keep `index.html`, `app.js`, `styles.css`, `netlify.toml`, `supabase-config.js` and the `images` folder together.

## 6. Test in this order

1. Sign in as a normal member and refresh the page. Confirm the same member dashboard returns.
2. Sign in as the Minister and refresh. Confirm the Minister dashboard and its extra administration pages return.
3. Open Member Register, search by name, membership number, phone and email, filter by gender/status/formation stage, open a record and inspect its history.
4. Edit a test member's details, then archive and restore that test record. Confirm the linked login and historical rows remain.
5. Issue a temporary password to a test member. Confirm it is shown once, the member completes email OTP, changes the password and can sign in again.
6. Open Member Directory, update a test profile photograph and contact visibility, and confirm online/offline presence.
7. Send messages in each chat channel. Test replies, reactions, edit, removal, pinning, search, attachments, read receipts, typing and online indicators.
8. Publish text, photo and video statuses. Test expiry display, privacy, viewing, reactions, replies, reporting and deletion.
9. Confirm community notifications appear, preferences save correctly and notifications can be marked read.
10. As Minister, review reports, remove reported content, apply a 24-hour community restriction to a test member, assign a test portal role and inspect Admin Logs.
11. Recheck attendance, formation, learning materials, quizzes, results, applications, responsibilities, meetings and notices.

## Important

A successful ZIP build does not itself apply SQL migrations or deploy Edge Functions. Complete steps 1–4 before testing the new features. Test sensitive account changes and moderation with non-critical test accounts first.
