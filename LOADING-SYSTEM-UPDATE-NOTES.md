# JUFRA Manyama — Website-wide Loading System

## What changed
- Added one consistent, accessible loading indicator for Supabase-backed activity throughout the website.
- The indicator identifies the operation where possible: loading live records, saving changes, removing a record, verifying an account, loading media, uploading media, or processing a secure request.
- Added a short delay before showing the global indicator and a short exit delay to avoid flicker on fast requests.
- Replaced the plain portal message “Loading live records…” with a branded page-loading state that names the section being opened.
- Added responsive styling, dark-theme support and reduced-motion handling.

## What did not change
- No Supabase tables, policies, functions, storage buckets or records were changed.
- No database query, authentication flow, page permission, or live-update subscription was intentionally changed.
- Existing action-specific button labels (for example, Saving, Uploading and Sending) remain in place.

## How it works
The app wraps the browser fetch function before creating the Supabase client. It observes request URLs and HTTP methods to display feedback while requests are in progress, then hides the indicator when outstanding requests finish. It passes the original request arguments through and returns the original response unchanged.

## Deployment
Upload the contents of this ZIP's `jufra-manyama-portal` folder to the existing Netlify site. No SQL migration is required.
