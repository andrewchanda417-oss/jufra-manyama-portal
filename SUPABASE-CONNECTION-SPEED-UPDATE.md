# JUFRA Supabase connection and chat-delivery performance update

This package is based on the latest top-navigation update and retains that navigation change.

## What changed
- Supabase Realtime remains the primary path for incoming chat updates.
- Replaced the 2-second chat catch-up polling loop with a quiet foreground fallback check (at most once every 12 seconds, and only when no recent Realtime refresh occurred).
- Background tabs no longer issue repeated chat catch-up queries.
- Returning online, restoring the tab, or reopening the page triggers an immediate catch-up refresh.
- Focus-triggered refreshes are throttled to prevent repeated requests when switching windows.
- Bumped the app.js URL version so browsers fetch the updated client script after deployment.

## What was deliberately not changed
- No Supabase tables, columns, indexes, RLS policies, authentication flows, or Edge Functions.
- No public or service-role keys.
- No chat history, message, attachment, voice-note, read-receipt, notification, or navigation features removed.

## Deployment
Deploy the ZIP contents with `index.html`, `app.js`, `styles.css`, and `supabase-config.js` at the site root. No SQL is required.

## Verification
The JavaScript syntax check and ZIP integrity check passed. This package has not been deployed to Netlify or tested against the live Supabase project from this environment.
