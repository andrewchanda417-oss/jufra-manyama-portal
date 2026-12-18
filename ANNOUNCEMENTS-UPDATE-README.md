# JUFRA Manyama Announcements Update

This update extends the existing `executive_announcements` feature.

## Deployment order

1. In Supabase SQL Editor, run `supabase/jufra-announcements-publishing-migration.sql`.
2. Confirm the SQL reports Success.
3. Deploy the contents of `jufra-manyama-portal` to Netlify (the contents, not the parent folder).

## Included in this first release

- Leadership publishing workspace on Notices page.
- Create announcement and save as draft.
- Publish announcements.
- Categories: General, Meetings, Formation, Events, Important, Emergency.
- Normal, Important and Urgent priorities.
- Pin announcements and optional expiry date.
- Optional attachment URL/name fields.
- Members see published, non-expired announcements.
- Minister and Vice Minister can manage all announcements; Secretary, Teacher and Treasurer can create and manage their own.
- Uses the existing `executive_announcements` table and existing live-update/notification triggers.

Attachments in this release are added as a URL (for example a file already hosted in an approved JUFRA location). Direct file upload, acknowledgement/read receipts, and readership analytics are not included in this first release.
