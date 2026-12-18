# Profile photo and Status reaction update

1. Deploy the updated website files to Netlify.
2. In Supabase SQL Editor, run `supabase/jufra-profile-photo-and-status-reaction-fix.sql` once.
3. Test a Status reaction from a second member. Existing reactions can now be updated by their owner under the same active-status visibility checks; members cannot edit another person's reaction.
4. Test changing a profile photo. The new photo is used in the member directory, private chat sender rows, and Status author/reaction insight areas. Ministers can also update a member photo from Member Directory; the SQL function restricts that action to active Minister accounts.

Profile photos remain in the existing private `jufra-community-media` bucket. The app uploads the file under the signed-in uploader's own folder, then stores its path on the target profile. Membership number, role, and membership status are not changed by this feature.
