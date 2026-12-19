# Product Requirements — Wanto Learning English

## Goals
- Deliver a responsive dark-mode Android-first English-learning app for Indonesian speakers.
- Provide a friendly, casual AI tutor that explains corrections in Indonesian, speaks naturally, and uses “gue/lu” without humiliating learners.
- Let the learner supply and remove their own OpenRouter API key; keep it only on-device.
- Make the tutor's default experience a call-like voice flow with an anime portrait, speech-to-text, and spoken AI replies; show no transcript/subtitles and save no call transcript or call log locally. Use the best available Indonesian male system voice, with a Jakarta-style conversational tone and clean, concise wording.
- Keep text chat as an explicit alternative with its own readable, locally stored history.
- Provide a daily practice activity and locally stored progress/streak.
- Prepare branded native assets and source/configuration for an Android release build.

## User-facing flows
1. **Home:** status, daily goal/streak, tutor call entry point, and daily challenge preview.
2. **Tutor:** default to voice-only conversation: final speech is sent automatically, AI replies are spoken, and no user/AI transcript is rendered or persisted in voice mode. Only in-memory turns may be used as context while the call is active; clear that context on hang-up or call error. The call continues listening after the spoken reply; users can explicitly switch to text chat, which retains the separate readable transcript and correction controls.
3. **Practice:** fetch a daily prompt from the app backend, accept an answer, show local completion feedback, and update local streak/progress.
4. **Settings:** save, test, update, show/hide, and delete the OpenRouter key; edit model ID; explain free-model availability and device-only storage.

## Technical requirements
- Use the initialized Expo Router / React Native / TypeScript starter, its prescribed runtime ports, and existing package manager.
- Keep local UI content readable on narrow phones, respect safe areas/keyboard, and avoid fixed-height layouts that clip.
- Store native secrets with Expo SecureStore; never send the API key to the app backend or persist it in conversation records.
- Voice-mode transcript and conversation context exist only in memory for the active call; never render or write voice turns to chat history, AsyncStorage, or another local log. Clear the in-memory context on hang-up and call failure. Keep existing text-mode history separate and non-destructive.
- Send the recognized utterance to OpenRouter for an answer; speech recognition and TTS may depend on Android/system speech providers. Do not imply that audio/transcript processing is fully local.
- At runtime, prefer an installed `id-ID` TTS voice whose device-provided label indicates male/Jakarta where identifiable; otherwise use the system Indonesian voice with a slightly lower pitch and measured rate. The exact gender/accent remains device-engine dependent.
- Ask the model for concise spoken replies with correct spelling, no filler/repeated words, and no Markdown decoration; sanitize common Markdown before TTS.
- Preserve model/API failures as user-readable states without printing secret values.
- Server lesson route contains static public exercises and accepts no API key or private transcript.
- Test tutor prompt/request construction, voice selection/text cleanup, and run the starter's TypeScript and targeted checks.

## Constraints and delivery
- App icon and related native branding files are required before the first application checkpoint.
- Android release signing and artifact generation are performed by the owner in the Manus Dashboard; do not run native release builds or export keystore credentials in the sandbox.
- Mobile's canonical repository remains Manus-managed. A separate user-owned GitHub repository needs its owner/repository destination to be identified and cannot replace the canonical Mobile repository for native builds.
