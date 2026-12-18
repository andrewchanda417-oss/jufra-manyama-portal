# JUFRA Manyama — Meeting Records update

This update adds a leadership Meeting Records workspace while preserving the existing portal and its current Supabase integrations.

## Included
- Meeting Records dashboard with total, upcoming, completed and minutes-pending counts.
- Schedule and edit meetings using the existing `executive_meetings` table.
- Save an agenda, meeting minutes, an attendance register and resolutions/action points for each meeting.
- Responsive layout for desktop and mobile.
- Additive database migration; existing meeting rows are not deleted or rewritten.

## Deployment
1. In Supabase SQL Editor, run `supabase/jufra-meeting-records-migration.sql`.
2. Wait for Supabase to report success.
3. In Netlify, manually deploy the contents of `jufra-manyama-portal` from this ZIP (so `index.html` is at the publish root).
4. Sign in as Minister, Vice Chairperson or Secretary and open **Meeting Records**.

The migration creates `executive_meeting_records` and restricts its read/write access to active JUFRA leadership accounts. The existing `executive_meetings` table remains the schedule source and must retain its current access policies.
