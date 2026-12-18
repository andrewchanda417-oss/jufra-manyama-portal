# JUFRA Manyama — Loading-time optimisation

## What changed

- Reuses the already verified signed-in user and profile while navigating the member portal. The profile is refreshed after 60 seconds, and it is cleared immediately on sign-out. The initial portal entry still verifies the account against Supabase.
- Prevents an older, slower page request from replacing the content of a newer page the member has already opened.
- Reworks the Overview to run independent Supabase reads in parallel.
- Replaces full-row downloads used only for dashboard totals with exact `HEAD` count requests. This avoids transferring thousands of member, attendance, task, meeting, notice or progress rows just to display a number.
- Runs the two notification-badge count requests in parallel.
- Runs independent chat-room requests in parallel. The channel list no longer fetches a room's full message view or the member mention list until a room is opened.
- Keeps the chat's existing recent-message window and message display limit, preserving the existing chat experience.
- Creates learning-resource signed URLs with bounded concurrency instead of waiting for every resource one at a time.
- Defers the Supabase and application scripts so HTML parsing is not blocked by script execution.
- Adds sensible Netlify cache headers: application code and HTML revalidate after deployment, while static images can be cached for 30 days.

## What did not change

- No Supabase schema, tables, policies, functions, storage buckets, or records were changed.
- No credentials or service-role keys were added.
- Existing page permissions, database filters, live subscriptions, member data, and learning resources are preserved.
- No sample or placeholder records were introduced.

## Deployment

Upload the contents of this ZIP's `jufra-manyama-portal` folder to the existing Netlify site, replacing the current files. No SQL migration is required.

## Verification performed

- `node --check app.js` passes.
- `netlify.toml` parses as valid TOML.
- The ZIP archive passes integrity validation.

The site has not been deployed or benchmarked against the live Supabase project from this package. Actual load-time improvement should be measured after deployment on the same device and network before and after the update.
