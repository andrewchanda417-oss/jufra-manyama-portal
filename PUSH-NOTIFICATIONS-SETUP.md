# JUFRA Manyama — Push Notifications Setup

This update adds a portal notification bell, unread count, notification history, phone push registration, a Minister broadcast composer, and automatic Web Push delivery for new records in `jufra_community_notifications` and (when present) `exec_ops_notifications`.

## 1. Run the database migration

In Supabase → SQL Editor, open and run:

`supabase/jufra-push-notifications-migration.sql`

It creates the private push-subscription table and the server-side notification webhook. It also stores a shared webhook secret in Supabase Vault. Keep the secret out of public website files.

## 2. Set Edge Function secrets

In Supabase → Project Settings → Edge Functions → Secrets, add the three values supplied privately in the setup conversation:

- `VAPID_PUBLIC_KEY`
- `VAPID_PRIVATE_KEY`
- `PUSH_WEBHOOK_SECRET`

The VAPID public key is also embedded in `app.js`. The VAPID private key and webhook secret must remain server-side only. Do not place them in public website files or publish them in documentation.

The migration creates the Vault-backed webhook trigger. After running the migration, store the same `PUSH_WEBHOOK_SECRET` value in Supabase Vault under the name `jufra_push_webhook_secret` using the SQL setup statement supplied privately.

Supabase Edge Functions must also have their normal project environment values available (`SUPABASE_URL`, the service-role key, and the publishable/anon key).

## 3. Deploy these three Edge Functions

Create/deploy the following folders as Edge Functions, keeping their names exact:

- `dispatch-push-notification`
- `admin-send-notification`
- `send-test-push`

Function JWT settings:

- `dispatch-push-notification`: Verify JWT **OFF**. It authenticates the database webhook using `x-jufra-push-secret`.
- `admin-send-notification`: Verify JWT **ON**. It checks that the caller is the active Minister.
- `send-test-push`: Verify JWT **ON**. It only queues a test notification for the signed-in user's own registered device.

The settings are also recorded in `supabase/config.toml`.

## 4. Deploy the website to Netlify

For manual deployment, extract the update ZIP, open the `jufra-manyama-portal` folder, and deploy the **contents of that folder**. `index.html`, `app.js`, `styles.css`, `service-worker.js`, and `manifest.webmanifest` must all be at the published site root. Do not deploy the outer ZIP folder as an extra nested directory.

## 5. Enable notifications on each phone/device

1. Sign in to the JUFRA portal.
2. Open **Notification Preferences**.
3. Tap **Enable phone notifications** and allow the browser permission.
4. Use **Send test notification** to verify that the device receives an alert.

On Android, use a current Chrome-based browser. On iPhone/iPad, add the site to the Home Screen first (Safari → Share → Add to Home Screen), open the installed JUFRA web app, sign in, then enable notifications. iOS Web Push requires a supported iOS/iPadOS version and a Home Screen web app.

Every member must enable notifications on each device they want to receive alerts on. Portal notifications remain available even if phone push is disabled.

## 6. Minister announcements

The active Minister opens **Notifications** and uses **Send a push announcement**. The audience can be everyone, a selected role, or one active person. The message is saved in the portal notification centre and dispatched to any registered devices. Members who turned off the Announcements preference are excluded from these broadcasts.

## Voice-note behaviour in this update

The chat voice-note preview, duration preview line, Discard button, Send voice note button, and attachment-size helper text have been removed. Stopping a recording uploads and sends it automatically. The recording remains limited to two minutes; the audio message retains its duration metadata and existing playback display.
