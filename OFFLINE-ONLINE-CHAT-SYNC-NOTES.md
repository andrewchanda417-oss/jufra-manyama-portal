# Offline/online chat message synchronization

This update improves catch-up for both private and general chats. While a chat is open, the existing authenticated polling checks for newer messages. When the browser returns online or the tab becomes visible again, it forces a fresh history fetch even if the newest message ID appears unchanged. This catches messages missed while offline, suspended, or disconnected. Existing Supabase RLS and notification code are unchanged.

No SQL migration is required.
