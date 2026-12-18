# JUFRA Manyama — Live updates deployment

1. Deploy the contents of this website folder to Netlify, replacing the previous website files. Keep the existing Supabase project and configuration.
2. In Supabase, open SQL Editor and run `supabase/jufra-live-leader-updates-migration.sql`.
3. In Supabase Database → Replication, the migration should add the available live-update tables to `supabase_realtime`. The migration also prints the relevant publication tables at the end.
4. Open the website, sign in as a member, and keep the portal open. Have a leader publish a gallery photo or an all-members status, and publish an announcement or formation resource.
5. Confirm that the Notifications item receives a red dot/count and a short sound. Open Notifications to see the new publication notification. Open Community Gallery, Status, Notices, Meeting Records or Learning Materials to see the latest content.

## Notes
- Browser audio is subject to browser permission rules. The sound becomes available after the user first clicks or presses a key on the page. The unread dot/count does not depend on sound permission.
- Existing member accounts, profiles, OTP settings and authentication data are preserved.
- A leader's status must have visibility set to `all_members` to notify member accounts. Leadership-only statuses are not sent to members.
- Notification preferences are respected: gallery/status posts use `membership_updates`, announcements use `announcements`, meeting updates use `meeting_reminders`, and learning resources use `formation_updates`.
