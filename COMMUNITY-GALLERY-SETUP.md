# Community Gallery setup

1. Open your existing Supabase project → SQL Editor.
2. Open `supabase/jufra-community-gallery-migration.sql` from this ZIP.
3. Run the complete SQL once. It creates a separate gallery table and public image bucket; it does not delete or replace existing tables or authentication.
4. Deploy the website folder to your existing Netlify site.
5. Sign in using any active leader account (Minister, Vice Chairperson, Secretary, Treasurer or Teacher/Formator). Open **Community Gallery**, choose a JPG/PNG/WebP photo, add a caption and upload.
6. Published photos will appear in the public homepage gallery and the leader portal.

Uploads are limited to 8 MB per image. Only active leaders can upload. Published photos are public. The Minister or original uploader can remove gallery rows in Supabase; storage deletion is also restricted.
