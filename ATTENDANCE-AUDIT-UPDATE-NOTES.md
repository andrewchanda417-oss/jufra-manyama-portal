# JUFRA Manyama — Attendance Record Protection & Audit History

## Deployment order
1. In Supabase SQL Editor, run `supabase/jufra-attendance-audit-migration.sql` and confirm it succeeds.
2. Upload the contents of `jufra-manyama-portal/` to the existing Netlify site.

## What this adds
- A database trigger records every attendance creation, edit, and deletion.
- Each audit entry stores the complete before/after row values, attendance/session/member IDs, acting profile (when available), action, and timestamp.
- The audit history is read-only in the portal.
- Only active Minister and Teacher/Formator profiles can read the audit table.
- The attendance register continues using its existing `session_id, member_id` upsert key; a unique index explicitly enforces one record per member per session.
- A new Attendance Audit page is visible only to Minister and Teacher/Formator.

Existing attendance records are not rewritten or deleted. Audit history begins from the time this migration is installed; it cannot reconstruct edits made before the trigger existed.
