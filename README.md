# Wanto Learning English

Aplikasi mobile dark untuk latihan percakapan bahasa Inggris dengan tutor AI berbahasa Indonesia. Dibangun memakai Expo/React Native dan backend Express/tRPC.

## Fitur
- Beranda, avatar tutor anime, shortcut percakapan, misi harian, dan streak lokal.
- Chat bahasa Inggris ke OpenRouter; model awal `openrouter/free` dapat diganti di Setelan.
- Koreksi kalimat dengan penjelasan Indonesia, gaya santai “gue/lu”, tanpa merendahkan pelajar.
- Panggilan voice-only tanpa transkrip di layar dan tanpa log percakapan lokal; konteks percakapan hanya di memori selama panggilan aktif.
- AI membacakan jawaban dengan voice Indonesia perangkat, mengutamakan label pria/Jakarta bila voice tersebut tersedia; jawaban lisan diminta singkat dan rapi tanpa filler atau Markdown.
- Mode chat teks tetap tersedia dengan riwayat terpisah; pengenalan suara `en-US` juga dapat dipakai untuk input teks.
- Katalog latihan harian dari backend; key, riwayat chat teks, dan progress tidak dikirim ke backend.
- Ikon launcher dan tema native dark.

## Catatan suara dan privasi
Ujaran yang dikenali dikirim langsung ke OpenRouter untuk menghasilkan jawaban; speech recognition dan suara TTS dapat bergantung pada layanan/provider yang aktif di perangkat. Pilihan suara pria dan aksen Jakarta tidak dapat dijamin jika engine Android tidak menyediakan voice berlabel yang sesuai. API key disimpan di perangkat dan tidak dikirim ke backend Wanto.

## Menyiapkan AI
Buat API key OpenRouter milik Anda sendiri, lalu masukkan di tab **Setelan**. Di Android/iOS key disimpan melalui SecureStore perangkat; di Web Preview memakai localStorage browser. Aplikasi mengirim request langsung ke OpenRouter dan tidak menyimpan key di server Wanto. Model gratis dan batas penggunaannya mengikuti ketersediaan OpenRouter.

## Menjalankan proyek
Proyek memakai Expo SDK 58. Backend tRPC berada pada port 3000 dan Metro/Preview pada 8081; keduanya dikelola runtime Mobile Dev Manus. Untuk pemeriksaan lokal gunakan `pnpm check`, `pnpm lint`, dan `pnpm test`.

## Android release
Aset dan konfigurasi Android disiapkan dalam source. Untuk APK personal atau AAB Play Store, pemilik proyek memulai build dan signing dari Dashboard Manus agar kredensial build yang terdaftar dipakai. Keystore pribadi tidak disimpan di repository. Belum ada file APK release yang dibuat dalam source ini.
