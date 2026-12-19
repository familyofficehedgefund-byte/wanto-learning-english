# Product Requirements — Wanto Learning English

## Goals
- Deliver a responsive dark-mode Android-first English-learning app for Indonesian speakers.
- Provide a friendly, casual AI tutor that explains corrections in Indonesian, speaks naturally, and uses “gue/lu” without humiliating learners.
- Let the learner supply and remove their own OpenRouter API key; keep it only on-device.
- Support text chat and a call-like voice flow with an anime tutor portrait, speech-to-text, and spoken tutor replies.
- Provide a daily practice activity and locally stored progress/streak.
- Prepare branded native assets and source/configuration for an Android release build.

## User-facing flows
1. **Home:** status, daily goal/streak, tutor call entry point, and daily challenge preview.
2. **Tutor:** configurable model-backed text conversation; clear connection/loading/error states; optional voice recognition with transcript review; optional text-to-speech response playback.
3. **Practice:** fetch a daily prompt from the app backend, accept an answer, show local completion feedback, and update local streak/progress.
4. **Settings:** save, test, update, show/hide, and delete the OpenRouter key; edit model ID; explain free-model availability and device-only storage.

## Technical requirements
- Use the initialized Expo Router / React Native / TypeScript starter, its prescribed runtime ports, and existing package manager.
- Keep local UI content readable on narrow phones, respect safe areas/keyboard, and avoid fixed-height layouts that clip.
- Store native secrets with Expo SecureStore; never send the API key to the app backend or persist it in conversation records.
- Preserve model/API failures as user-readable states without printing secret values.
- Server lesson route contains static public exercises and accepts no API key or private transcript.
- Test tutor prompt/request construction and run the starter's TypeScript and targeted checks.

## Constraints and delivery
- App icon and related native branding files are required before the first application checkpoint.
- Android release signing and artifact generation are performed by the owner in the Manus Dashboard; do not run native release builds or export keystore credentials in the sandbox.
- Mobile's canonical repository remains Manus-managed. A separate user-owned GitHub repository needs its owner/repository destination to be identified and cannot replace the canonical Mobile repository for native builds.
