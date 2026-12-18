# St. Mark Parish JUFRA Manyama — Website and Member Portal

Responsive public website and authenticated member/leadership portal for St. Mark Parish Junior Franciscans (JUFRA), Manyama.

## Included

- Franciscan Tau logo and St. Francis of Assisi artwork.
- Responsive public pages: Home, About JUFRA, St. Francis, Activities, activity details, Member & Leader Portal, Gallery and Contact.
- Three-dot navigation, site search, light/dark theme and mobile layouts.
- Supabase password validation followed by email OTP verification through the deployed `begin-login` and `verify-login` Edge Functions.
- Role-aware portal navigation, automatic Supabase session restoration, member directory and profile editing, member register search/filtering, member history, safe archive/restore, and Minister-only temporary-password management.
- Membership application approval/rejection through the existing authorised database RPC functions.
- Formation programme proposal capture in `exec_ops_records` (module key `formation_programme`).
- Teacher quiz creation through `jufra_create_quiz`, published member quiz-taking through `jufra_start_quiz`, `jufra_get_quiz_questions`, `jufra_save_quiz_answers` and `jufra_submit_quiz`, and teacher marking/results through `jufra_get_teacher_quiz_results` and `jufra_grade_quiz_response`.
- Real-time Chat Room with five seeded channels, message replies, reactions, editing/removal, pinning, search, attachments, read receipts, typing and presence indicators.
- 24-hour Status / Stories with text, photo and video posts, visibility controls, views, reactions, replies, reporting and moderation.
- Community notifications with preference controls, report moderation, temporary community restrictions, Minister leadership-role administration and administrative logs.
- Honest empty states where no records exist; no fabricated members, notices, meeting dates, photos or financial figures.

## Deploy to Netlify

1. Extract this ZIP.
2. Upload the **contents** of the `jufra-manyama-portal` folder to your Netlify site (or connect the folder through your normal deployment workflow).
3. Keep `index.html`, `app.js`, `styles.css`, `netlify.toml` and the `images` folder together.
4. Open the published website and test sign-in with an active account.

The Supabase project URL and publishable key are configured in `app.js`. The publishable key is intended for browser use. Never place a service-role key, Resend API key or OTP HMAC secret in this folder. Those secrets belong only in Supabase Edge Function secrets.

## Learning material publication notifications

- Published resources appear automatically in the member Learning Materials page, filtered by the member’s formation stage.
- New publication notifications include the exact `formation_resources.id` in `jufra_community_notifications.resource_id`.
- A member can open a `formation_update` notification to load the Learning Materials page and open that specific resource.
- The Supabase database update for `resource_id` and the publication trigger must be applied before deploying this frontend release.

## Authentication

The website uses these Supabase Edge Functions (deploy the updated source files in this ZIP before activating this release):

- `https://ahxgpqfmfeojvrkdnrtp.supabase.co/functions/v1/begin-login`
- `https://ahxgpqfmfeojvrkdnrtp.supabase.co/functions/v1/verify-login`

The password is checked server-side, then the user must enter the emailed six-digit OTP before the frontend establishes a Supabase session. The updated `verify-login` function uses an atomic one-time OTP claim and supports the mandatory temporary-password change flow. Keep all secrets server-side. See [OTP-SETUP.md](OTP-SETUP.md) and [PASSWORD-MANAGEMENT-SETUP.md](PASSWORD-MANAGEMENT-SETUP.md).

## Required Supabase setup for this release

The new community screens depend on the additive migration in [COMMUNITY-UPGRADE-SETUP.md](COMMUNITY-UPGRADE-SETUP.md). Apply the OTP hardening migration and the community upgrade migration in the order documented there before deploying the website. The existing member archive and password-management migrations are separate prerequisites and should not be rerun if already applied.

Finance screens remain informational placeholders until approved finance tables and permissions are available. Other existing formation, attendance, learning and quiz screens continue to use their existing production tables and secure RPC functions. Public gallery photos and public notices are not invented; they appear only after real content is published through an authorised workflow.

The original `supabase/otp-login-migration.sql` is a historical setup migration. Do not rerun it against a database where the OTP tables and functions already exist.


## Formation assessments — backend prerequisites

The quiz screens call the secure database RPC functions listed above. The quiz database migration that creates `jufra_create_quiz`, `jufra_grade_quiz_response`, `jufra_get_teacher_quiz_results` and `jufra_get_member_quiz_result` must be successfully applied before those screens can complete their workflows. The earlier member-facing quiz RPCs (`jufra_start_quiz`, `jufra_get_quiz_questions`, `jufra_save_quiz_answers`, `jufra_submit_quiz`) must also exist. Do not expose answer-key tables to authenticated members.

The quiz builder accepts a JSON question array and sends it to the server-side quiz creation RPC; answer keys remain server-side. Member quiz access requires an active member record linked to the signed-in profile. No member records are fabricated by this website.

## Member Portal additions
The Member Portal now includes personal attendance, formation progress, stage-filtered published lessons and learning materials, quiz-taking, and released quiz results. Apply `member-portal-migration.sql` in Supabase SQL Editor to add the member-only SELECT policies and the safe `jufra_get_member_quiz_results()` RPC. The RPC returns only the signed-in active member's own submitted/graded results for quizzes where `show_results` is enabled. It does not expose answer keys or another member's records.


## Professional Franciscan design and Chat Room correction (12 December 2026)

- Added a unified forest-green, ivory and warm-gold design system for the public site and portal components.
- Refined portal navigation, headers, cards, forms, tables, dialogs, focus states and mobile layouts.
- Reused the locally bundled optimized St. Francis artwork for the hero background instead of depending on a large remote background image.
- Added lazy loading and asynchronous decoding to below-the-fold images; the hero image remains eager.
- Added reduced-motion support and clearer keyboard focus styling.
- Fixed the Chat Room `reads is not defined` error by exposing the read-receipt rows from the message renderer through a scoped window property consumed by the chat event wiring.

No database schema, authentication flow, member records or Supabase migrations were changed by this visual and frontend bug-fix update. The JavaScript syntax check passed. Live Supabase and production-browser testing still needs to be completed after deployment.

## Premium Forest Theme and Community Gallery update

This build applies the Premium Full Forest visual system across public pages and portal workspaces. It also adds a dedicated leader-only Community Gallery upload workflow.

Before deploying the gallery feature, run `supabase/jufra-community-gallery-migration.sql` once in the existing Supabase SQL Editor. See `COMMUNITY-GALLERY-SETUP.md`. This is an additive migration; it does not replace existing tables, member records or authentication.


## Live leader updates, notifications and home navigation (12 Dec 2026)

This update adds immediate member-portal refreshes for new or edited gallery photos, member-visible status posts, announcements, meeting records and published formation resources. New leader publications create in-app notifications for active member accounts, respecting the existing announcement, formation and membership notification preferences. The Notifications navigation item displays a red unread dot and count; a short two-tone sound plays for incoming notifications after the member has interacted with the page (browser audio-permission requirement).

### Required Supabase step

After uploading the updated website files, open **Supabase → SQL Editor** and run `supabase/jufra-live-leader-updates-migration.sql` once. It installs additive notification triggers and enables Realtime for the relevant existing tables. It does not reset accounts or delete records. The SQL safely skips optional tables if they are not present.

The top navigation Home link now returns an authenticated member/leader to their dashboard Overview rather than leaving the portal session view. The homepage hero motto is updated to PEACE / PAX / ICHIBOTE / MUTENDERE / FRANCISCO SHIFWE UTULOMBELEKO.
