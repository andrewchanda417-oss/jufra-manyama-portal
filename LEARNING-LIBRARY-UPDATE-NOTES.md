# Franciscan Digital Learning Library — Update Notes

This update extends the existing Learning Materials module. It does not create a new database table or replace existing records.

## Website changes

- Member Learning Library now has All, Documents, Music and Videos filters, plus search.
- Audio resources open in an in-page audio player with native browser controls.
- Video resources open in an in-page video player with native browser controls and full-screen support where the browser supports it.
- Documents continue to open through a signed private-storage URL.
- Formation-stage filtering and published-only member queries remain in place.
- Minister / Teacher-Formator resource form now supports document, audio, video and external-link categories.
- Website upload validation now matches the 200 MB bucket limit.
- Resource uploads continue to use the existing `formation_resources` table and `franciscan-learning` bucket.
- External-link resources now store `storage_bucket = 'franciscan-learning'` because the existing database column is NOT NULL.
- If a database insert fails after a file upload, the just-uploaded object is removed to avoid an orphaned file.

## Supported upload types in the current bucket configuration

Documents: PDF, DOC, DOCX, PPT, PPTX, EPUB.

Audio: MP3, M4A, AAC, WAV, OGG, Opus (stored with the OGG audio MIME type), FLAC.

Video: MP4, WebM, OGG video, MOV, AVI, MKV.

The bucket limit is 200 MB. The Supabase project-level upload limit may be lower. Browser playback is codec-dependent: files that a browser cannot decode can still be opened or downloaded where the browser and file permissions allow it. For very large uploads, resumable uploads are preferable; this version uses the existing Supabase JS upload method.

## Storage read-policy refinement

The deployed policy named `Learning Centre published resource read` currently grants authenticated users access only when a matching resource is published. To preserve staff preview access to unpublished draft files while keeping members limited to published resources, run this targeted policy refinement in Supabase SQL Editor:

```sql
DROP POLICY IF EXISTS "Learning Centre published resource read"
ON storage.objects;

CREATE POLICY "Learning Centre published resource read"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'franciscan-learning'
  AND (
    public.exec_ops_can_access_module('learning')
    OR EXISTS (
      SELECT 1
      FROM public.formation_resources r
      WHERE r.storage_bucket = storage.objects.bucket_id
        AND r.storage_path = storage.objects.name
        AND r.published = TRUE
    )
  )
);
```

This preserves the existing upload, update and delete policies. It does not make the bucket public. Active members continue to rely on the published-resource policy on `public.formation_resources` and the matching published-resource Storage check.

## Deployment and verification

1. Run the Storage read-policy refinement above.
2. Deploy the contents of this ZIP to the existing Netlify site, preserving the existing Supabase project and configuration.
3. Sign in as Minister or Teacher/Formator and upload one small test audio file and one small test video, initially as drafts.
4. Confirm staff can open draft files; publish each test resource when ready.
5. Sign in as a normal member whose formation stage is eligible. Confirm published audio/video appear and play; confirm unpublished drafts do not appear.
6. Confirm the existing PDF materials still open.

Do not delete the two similarly titled St. Francis PDFs just because their titles match. They have different record IDs and different storage paths.
