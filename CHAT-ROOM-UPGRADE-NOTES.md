# JUFRA Manyama Chat Room Upgrade

## Included in this package
- Room cards with channel descriptions, latest message previews and unread counts.
- Sender profile photographs or initials, with role labels beside names.
- Compact message composer: the chat page initially shows only “Type a message…” and an attach icon. Tapping the message field opens the editor and focuses it; selecting the attach icon opens the file picker.
- Non-sticky composer so it does not remain fixed over the message history.
- Refined forest-green / charcoal styling with gold accents, responsive room cards and message metadata.

## Existing chat features retained
The current app code already includes real-time message updates, replies, editing and deleting, reactions, copy, date separators, image/document attachments, message search, typing indicators, online presence, read receipts, pinned messages and message reporting. These have been preserved.

## Database changes
No new SQL migration is required for this visual update. It uses the existing JUFRA chat tables, community profile RPC and storage bucket already referenced by the current project. Existing records and account data are not modified by the package.

## Deployment
1. Keep a backup of the currently deployed site files.
2. Extract this ZIP.
3. Deploy the contents of `jufra-manyama-portal` to the existing Netlify site (do not create a new site).
4. Sign in and test room switching, message send, reply, attachments and realtime updates with two test accounts.

This is a frontend source update; it has not been deployed to the live Netlify site from this workspace.

## Follow-on chat tools included in this package
- Member finder using the existing `members` table; selecting a result inserts an `@Name` mention into the composer.
- `@Name` autocomplete list in the message composer.
- Optional incoming-message sound, controlled by a checkbox and remembered in the current browser.
- Minister-only “Important announcement” shortcut that posts to the existing `announcements` chat room (when that room exists); normal Supabase row-level security still applies.

These additions are frontend-only and use existing tables. Mentions are message text, not a separate notification workflow. No new SQL is required.

## Dedicated channel pages and message composer update
- The Chat Room landing view now presents the available channels as a channel directory. Selecting a channel opens a dedicated channel view instead of scrolling down to the conversation on the directory page.
- Each channel view has a Back to Channels control, channel switching, its own message history/search, member lookup, realtime presence and messaging tools. Channel routes use the browser hash (`#chat/<channel-slug>`) so a channel can be refreshed or revisited directly after sign-in.
- Browser back/forward navigation switches between the channel directory and the selected channel view.
- Replaced the collapsed/expandable message composer with a permanently visible single-row “Type a message…” input, attachment icon and Send button. It is part of the normal page flow and is not sticky.
- Existing Supabase chat tables, room IDs, messages, membership, storage and RLS policies are unchanged. No SQL migration is required for these frontend changes.


## December 2026 chat usability update
- Sending a message and receiving realtime message/reaction/read updates refreshes only the message list; the full portal panel is not replaced with the global loading screen.
- The large JUFRA Community / Chat Room intro is hidden while an individual channel is open.
- Added a Chat with Leaders channel page backed by the existing `executive_board` records and existing private executive photo storage. It is a leader directory view and does not create or alter chat-room records.
- Kept the Find a JUFRA Member search.
- On phones, sent messages align right and received messages align left with transparent, bubble-free message bodies. Separate sent/received text colours can be changed with colour pickers and are saved in that browser.
- Added browser history handling so the phone/browser Back action returns from a channel to the channel list, then to the portal overview rather than immediately leaving the site.
- No database migration or Supabase schema changes are included.
