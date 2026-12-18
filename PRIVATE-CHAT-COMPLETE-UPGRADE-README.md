# JUFRA Manyama — Private Chat Complete Upgrade

This package preserves the existing one-to-one private chat and adds a single responsive finishing pass.

## Included in the website
- Existing private conversations and one-to-one member directory.
- Existing text messages, image/video/document attachments, voice notes, replies, reactions, message editing and deletion.
- Existing sent/seen receipts, typing indicator, online presence, unread counts, real-time message updates and private-message notifications.
- New Shared media filter for quickly viewing messages that contain attachments.
- New per-device chat mute control for the in-chat sound alert.
- New Clear for me control. It hides the existing history on the current browser/device only; it does not delete the other participant's messages.
- New Block/Unblock and Report controls backed by the SQL migration below.
- Improved responsive layout and touch-sized controls for phones, plus keyboard focus styling.

## Required Supabase step
Run `supabase/jufra-private-chat-complete-upgrade.sql` once in Supabase SQL Editor. It creates private-chat block/report tables, their row-level security policies, and a server-side insert guard so a blocked pair cannot exchange new messages. Existing private conversations and messages are not deleted.

## Notes
- Chat mute and Clear for me are browser/device-local settings. They do not mute operating-system push notifications or erase server-side messages.
- Blocking prevents new private messages in either direction while the block exists. Existing conversation history is retained.
- Reports are stored for Minister/Admin review; the migration does not expose private message contents to moderators through a new broad read policy.
