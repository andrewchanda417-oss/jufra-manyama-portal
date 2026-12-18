# JUFRA Private Chat Attachment Preview and Receiver Access

This update adds a pre-send preview for selected images, videos, audio and documents. Users can remove a selected attachment before sending. On the receiving side, images open in a new tab, videos have inline playback plus Open/Download links, audio has playback plus Open/Download links, and documents have Open/Download links.

No database migration is included. The existing `jufra-private-chat-files` private bucket and participant SELECT policy from the private-chat feature migration are used to create fresh signed URLs for conversation participants when each message thread is rendered.

Deploy the contents of this ZIP to Netlify. Confirm the private bucket and the participant-read storage policy from `supabase/jufra-private-chat-feature-parity-migration.sql` are present in the live Supabase project.


## Single-tap receiver opening
Image, video, audio and document attachment tiles now open from one tap in the receiving private chat. Images open in a full-screen viewer; videos open and attempt playback immediately; audio opens with playback controls and attempts playback; documents open directly in a new tab.
