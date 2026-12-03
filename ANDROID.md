# ENQU for Android

## Build the APK on GitHub
1. Copy these files into the repository and push to `main`.
2. If the repository has no `.env` file, open Settings > Secrets and variables > Actions >
   Variables and add `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` and
   `VITE_SUPABASE_PROJECT_ID`.
3. Open Actions > Build Android APK > Run workflow.
4. Download `enqu-debug-apk` from the finished run, unzip it and install the APK on your phone.

## On the phone
- Allow notifications when asked.
- For on-time alerts, allow "Alarms & reminders" for ENQU in Android settings.

## Limits of this test build
- Each run signs the APK with a new debug key. Uninstall the old copy first; this erases
  locally stored notes, to-dos and events.
- The Play Store needs a signed release bundle and a permanent signing key.
- Alerts are stored in a shared table that anyone can read, edit or delete. Fix before publishing.
