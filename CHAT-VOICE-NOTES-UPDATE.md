# JUFRA Manyama Chat Voice Notes Update

## Frontend
- Adds microphone recording controls to each chat channel.
- Members can record up to 2 minutes, stop, preview, discard, and send a voice note.
- Voice notes are uploaded to the existing private `jufra-community-media` Supabase Storage bucket.
- The uploaded file path and audio metadata are saved in the existing `jufra_chat_messages.attachments` JSONB field.
- Received voice notes display an inline audio player in the message.
- Existing text messages, file attachments, replies, reactions, read receipts, and realtime chat remain in place.

## Supabase step required
Run `supabase/jufra-chat-voice-notes-migration.sql` once in the Supabase SQL Editor. It updates the existing private bucket's allowed MIME types to include common browser audio formats. It does not create or modify chat tables or existing messages.

The bucket retains its 10 MB per-file limit. The browser UI limits each recording to 2 minutes. Recording requires microphone permission and a secure HTTPS page (Netlify provides HTTPS).

## Deployment
Deploy the updated website files from the project root, including `app.js`, `styles.css`, and the new SQL migration and notes. Run the Supabase migration before testing voice-note uploads.

## Test
1. Sign in with an active JUFRA account and open a chat channel.
2. Allow microphone access and record a short note.
3. Stop, preview, then send the voice note.
4. Sign in with a second active account and verify the note plays in the same channel.
5. Test on a phone and desktop. If a browser does not support MediaRecorder, use a current Chrome, Edge, or Safari browser.
