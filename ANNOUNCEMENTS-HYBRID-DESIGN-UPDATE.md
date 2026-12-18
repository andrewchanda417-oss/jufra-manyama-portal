# JUFRA Manyama — Hybrid Announcements Page

This update redesigns the existing Notices page as a hybrid community noticeboard and announcement feed.

## Included
- JUFRA-branded announcements hero and community noticeboard header.
- Pinned official notice section.
- Latest updates feed with responsive announcement cards.
- Category filters and live text search.
- Full announcement reader modal.
- Leadership publishing workspace and draft list.
- Refined create/edit announcement form.
- Responsive desktop and mobile layouts.
- Uses the existing `executive_announcements` table and existing role policies.

## Existing permissions retained
- Minister and Vice Minister can manage all announcements.
- Secretary, Teacher and Treasurer can publish and manage their own announcements.
- Members can view published, non-expired announcements.

## Deployment
1. Extract this ZIP.
2. Open `jufra-manyama-portal`.
3. Upload the contents of that folder to the existing Netlify site using manual deploy.
4. After deployment, hard-refresh the site with Ctrl + Shift + R.

No additional SQL migration is required for this visual update. It uses the announcement columns added by `supabase/jufra-announcements-publishing-migration.sql` in the previous release.

## Current release limitations
- Attachments remain links to already-hosted files; direct file upload is not added here.
- Read receipts and readership analytics are not added in this release.
