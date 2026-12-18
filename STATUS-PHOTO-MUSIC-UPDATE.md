# JUFRA Status Photo Music Update

Members can now attach an audio track to a photo status. The composer previews the selected photo and music before publishing; the Status viewer displays an audio player for the attached track. Music is optional and only offered when the selected media is a photo. Supported formats: MP3, M4A, AAC, OGG and WAV; maximum 10 MB. Video and text statuses remain unchanged.

## Required Supabase step
Run `supabase/jufra-status-photo-music-migration.sql` once in the Supabase SQL Editor before deploying this website ZIP. It adds `music_path` and `music_name` and updates the private media read helper so only members permitted to view an active status can access its attached music. Existing upload policies already restrict status uploads to the signed-in member's own folder.

Music playback depends on the browser's autoplay policy. The player is visible with controls so a viewer can tap Play if automatic playback is blocked. Only upload audio you have permission to share with the JUFRA community.


## Music crop and 30-second story timing update
- Members can select a song and choose a start/end section in the Status composer.
- The selected segment is decoded in the browser and uploaded as a trimmed WAV clip; the full original track is not uploaded.
- The maximum selected clip length is 30 seconds.
- The story progress bar and automatic advance are now 30 seconds.
- Photo status music is previewable before publishing and plays with the photo status.
- Audio decoding depends on browser codec support; use a current Chrome, Edge or Safari browser for best compatibility.
