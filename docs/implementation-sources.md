# Sumber implementasi

- OpenRouter, *Create a chat completion*: `POST https://openrouter.ai/api/v1/chat/completions`, autentikasi Bearer API key, dan bentuk messages. https://openrouter.ai/docs/api-reference/chat-completion
- OpenRouter, *Models*: katalog dan endpoint model yang dapat diperiksa untuk ketersediaan model. https://openrouter.ai/docs/guides/overview/models
- OpenRouter, *Free Models Router*: router model gratis yang menjadi nilai awal `openrouter/free`. https://openrouter.ai/openrouter/free
- Expo Speech Recognition: paket speech-to-text untuk iOS, Android, dan Web dengan config plugin serta event hasil transkripsi. https://github.com/jamsch/expo-speech-recognition
- Expo Speech SDK 58: `getAvailableVoicesAsync()` mengembalikan voice yang tersedia di perangkat; `Speech.speak()` menerima identifier voice, language, pitch, dan rate. Voice identifier sebaiknya diambil saat runtime karena bergantung pada perangkat. https://docs.expo.dev/versions/latest/sdk/speech/
