# Private Chat Attachment Access Fix

1. Run `supabase/jufra-private-chat-attachment-access-robust-fix.sql` in Supabase SQL Editor.
2. Deploy the website folder to Netlify.
3. Sign in as the receiving member and open the photo/document again.

The storage buckets remain private. The migration grants read access only when the exact storage object path is listed in an undeleted private message and the signed-in member is an active participant in that conversation. The app tries the dedicated private-chat bucket first, then the legacy community bucket for older attachments.
