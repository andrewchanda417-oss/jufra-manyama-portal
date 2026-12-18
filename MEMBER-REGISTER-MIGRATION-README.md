# JUFRA Manyama — Safe Member Register Migration

This package includes `member-register-safe-management.sql`.

## What it changes
- Adds `archived_at`, `archived_by`, and `archive_reason` to `public.members`.
- Replaces the existing broad Minister+Secretary `ALL` policy with Minister-only row updates.
- Leaves the existing authorised SELECT policy in place, so the Secretary can continue viewing the register.
- Provides Minister-only RPC functions to edit, archive, and restore member records.
- Writes sensitive actions to `public.member_admin_audit`.
- Does not delete `auth.users`, `profiles`, attendance, quiz attempts, formation progress, guardian links, or enrolment audit records.
- Does not provide a physical DELETE policy for `public.members`.

## Before running
1. Take a Supabase database backup.
2. Confirm the `public.has_portal_role(text[])` helper exists (the current policies already reference it).
3. Run the SQL in the Supabase SQL Editor.
4. Check the SQL Editor reports success.

## Frontend integration required
The Member Register must query only active rows with `.is('archived_at', null)` and use the RPC functions:
- `jufra_update_member`
- `jufra_archive_member`
- `jufra_restore_member`

The archived-member view should query rows where `archived_at` is not null and expose Restore only to the Minister.

## Important source-package limitation
The supplied ZIP currently contains a Member Register renderer and record modal, but it does not contain the `renderPortal()` function or a `#portalPanel` element in `index.html`. The OTP success handler calls `renderPortal()`, and `loadPortalPage()` expects `#portalPanel`. Therefore this ZIP is not a complete runnable portal source for implementing and testing the requested dashboard/session restoration. The password-management Edge Functions are also absent. Do not deploy this package as a completed website update.
