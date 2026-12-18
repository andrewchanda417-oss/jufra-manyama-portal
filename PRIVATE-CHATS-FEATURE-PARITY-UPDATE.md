# JUFRA Private Chats — Full Messaging Upgrade

This update adds the main one-to-one messaging tools: attachments and voice notes, replies, edit/delete own messages, copy, emoji reactions, read receipts, live updates, typing and online presence, unread badges, message search, notification sound, sent/received bubble color preferences, and discreet push alerts that say only that a private message arrived (never the message content). The group Chat Room is unchanged.

## Supabase step
Run `supabase/jufra-private-chat-feature-parity-migration.sql` in the Supabase SQL Editor after the existing private-chat migration and active-account hardening. This creates a separate private storage bucket with participant-only read access.

## Netlify step
After the SQL succeeds, deploy the contents of `jufra-manyama-portal` to Netlify (keep `index.html` at the publish root).

Private attachments are stored in a separate private bucket. Database row-level security limits access to the two active conversation participants. This is access-controlled messaging, not end-to-end encryption; project administrators with privileged database/storage access may still access stored data.
