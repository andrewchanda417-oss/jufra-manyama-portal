# JUFRA Manyama — WhatsApp-style Status update

This update adds the missing member Status page UI and connects it to the existing community Status tables and private media bucket.

## Deploy
1. Extract this ZIP and deploy the complete `jufra-manyama-portal` folder to Netlify, replacing the current site files.
2. In Supabase SQL Editor, run `supabase/jufra-community-upgrade-migration.sql` only if the JUFRA community upgrade migration has not already been applied. It is written with repeatable `IF NOT EXISTS` / policy replacement patterns, but review any SQL errors before proceeding.
3. Confirm the private `jufra-community-media` bucket and the `jufra_member_statuses`, `jufra_status_views`, `jufra_status_reactions`, and `jufra_status_replies` tables exist, and that the migration's RLS policies are active.
4. Sign in with a test member account and open **Status**. Publish a text update, then test an image/video, a reaction, a reply, and deletion.

## Included
- Member-only status feed (authenticated portal only; no public homepage feed).
- Text, image and short video posts (10 MB max), private signed media URLs.
- 24-hour expiry timestamps, owner deletion, view receipts, reactions and replies.
- Live refresh subscriptions and green/grey seen rings.
- Responsive styling compatible with the site's light/dark themes.

## Important limits
- This update does not deploy the website or apply SQL to Supabase.
- Expired rows are filtered from the feed by `expires_at`; physical row cleanup can be scheduled separately.
- Status viewer opens an individual update; multi-story auto-advance/progress playback is not included in this first implementation.

## Reply notification and Status insights enhancement
- Opening a `status_reply` notification now starts a one-to-one Private Chat with the exact replier (`actor_id` on the notification); it does not route to the generic Status page.
- Owners of a Status can expand separate lists showing the members who viewed it and the members who reacted, including reaction emoji and timestamp.
- This uses the existing `jufra_community_notifications.actor_id`, `jufra_status_views`, `jufra_status_reactions`, community profile RPC, and private-chat start RPC. No additional database migration is required.
