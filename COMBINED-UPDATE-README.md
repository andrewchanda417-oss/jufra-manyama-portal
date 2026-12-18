# JUFRA Manyama — Combined Voice Notes + Push Notifications Update

This package contains two coordinated updates:

1. **Chat voice notes:** stopping a recording automatically uploads and sends it. The preview panel, preview duration label, Discard and Send voice note buttons, and attachment-size helper text are removed. The compact microphone icon, live recording waveform, two-minute limit, message playback and duration metadata remain.
2. **Notifications:** the existing portal notification centre gains a header bell and unread count. Members can opt in to browser push alerts in Notification Preferences. The active Minister can send a push announcement to everyone, a role, or one active person. New rows in the existing portal notification streams are dispatched to each recipient's registered devices.

## Required setup

1. Run `supabase/jufra-push-notifications-migration.sql` in the existing Supabase SQL Editor.
2. Follow `PUSH-NOTIFICATIONS-SETUP.md` to set the three Edge Function secrets, configure the matching Vault secret privately, deploy the three Edge Functions, and confirm their JWT settings.
3. Deploy the **contents** of `jufra-manyama-portal` to Netlify so `index.html` is at the site root.
4. Sign in and enable phone notifications under **Notification Preferences** on each device.

The push delivery service is not active until the Supabase migration, Edge Function deployments, and Edge Function secrets are configured. Existing portal notifications continue to work independently of push permission.
