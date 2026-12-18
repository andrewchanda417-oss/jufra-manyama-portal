# JUFRA Manyama — Premium Dark Theme with Blue Accents

This update enhances the existing theme system without changing the saved theme preference behaviour.

## Design
- Deep navy / charcoal page backgrounds with subtle blue undertones.
- High-contrast white headings and soft blue-grey supporting text.
- Blue active navigation, focus rings, links, controls, badges and primary actions.
- Dark, readable forms, tables, dialogs, attendance pages, quiz editor, chat and Status.
- The existing card-free layout is retained; separators replace decorative card fills.
- Franciscan imagery and the homepage photographic hero remain in place with a dark blue overlay.

## Theme behaviour
- First visit continues to follow the device system preference.
- A manually selected Light or Dark preference remains saved in local storage.
- Light Mode CSS is not modified by this update.
- No Supabase migration or environment-variable change is required.

## Deployment
Upload the contents of `jufra-manyama-portal` to the existing Netlify site, or deploy this ZIP using the site's normal deploy workflow. After deployment, hard-refresh with Ctrl+Shift+R and test the public homepage, member portal, leader dashboard, attendance, quiz editor, chats, Status and dialogs in Dark Mode, then switch to Light Mode to confirm it remains unchanged.
