# JUFRA Manyama — Modern Franciscan Full Website Refresh

## Included
- Fresh public homepage styling.
- Updated public information, activity, formation, gallery and contact page styling.
- Unified member and leadership portal styling.
- Coordinated login, forms, tables, chat, status, gallery, quiz, results and marking interfaces.
- Responsive layouts for desktop, tablet and mobile.
- Coordinated light and dark theme palettes.

## Important
- This is a visual-only update. No Supabase SQL or database migration is required.
- Existing `app.js`, `supabase-config.js`, Supabase authentication, roles, permissions, quiz functions, marking, awards, member results, retakes, chat, notifications and refresh-page restoration are preserved from the current site package.

## Manual Netlify deployment
1. Extract this ZIP.
2. Open the `jufra-manyama-portal` folder.
3. Deploy the **contents of that folder** to Netlify, so `index.html` is at the publish root.
4. Do not deploy the outer ZIP folder as an extra nested directory.
