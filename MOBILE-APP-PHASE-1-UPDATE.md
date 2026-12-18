# JUFRA Manyama — Mobile App Phase 1

## Included
- Added a shared native-style bottom navigation for authenticated members, leaders, and administrators on phone-sized screens.
- Main destinations: Home, Chats, Status, Community, and More.
- More menu exposes the remaining pages permitted by the signed-in user's existing role menu, including Private Chats, Notifications, formation/learning, records, and administration tools.
- Mobile unread badges reuse the existing unread-count queries for general chat, private chat, statuses, and notifications.
- Added a mobile appearance toggle that uses the existing remembered `jufra-theme` preference.
- Mobile sign-in/reload opens the Home/Overview page by default; explicit chat deep links still open Chat Room.
- Public website header is hidden while an authenticated portal session is open on mobile, avoiding a duplicate website navigation bar.
- Desktop navigation and role-specific page menus remain unchanged.

## Database and deployment
- No SQL migration or Supabase policy changes are required.
- Existing Supabase authentication, data, storage, and role checks are retained.
- Deploy the contents of `fulltheme/jufra-manyama-portal/` as the site root, as with previous portal ZIPs.

## Phase 1 scope
This phase establishes the mobile application shell and navigation. Individual pages will be redesigned and tested in later phases while continuing to use the existing page renderers and database operations.
