# Wanto Learning English

Aplikasi mobile dark untuk latihan percakapan bahasa Inggris dengan tutor AI berbahasa Indonesia. Dibangun memakai Expo/React Native dan backend Express/tRPC.

## Fitur
- Beranda, avatar tutor anime, shortcut percakapan, misi harian, dan streak lokal.
- Chat bahasa Inggris ke OpenRouter; model awal `openrouter/free` dapat diganti di Setelan.
- Koreksi kalimat dengan penjelasan Indonesia, gaya santai “gue/lu”, tanpa merendahkan pelajar.
- Pengenalan suara `en-US` dengan transkrip yang bisa ditinjau, serta pembacaan jawaban tutor.
- Katalog latihan harian dari backend; key, riwayat, dan progress tidak dikirim ke backend.
- Ikon launcher dan tema native dark.

## Menyiapkan AI
Buat API key OpenRouter milik Anda sendiri, lalu masukkan di tab **Setelan**. Di Android/iOS key disimpan melalui SecureStore perangkat; di Web Preview memakai localStorage browser. Aplikasi mengirim request langsung ke OpenRouter dan tidak menyimpan key di server Wanto. Model gratis dan batas penggunaannya mengikuti ketersediaan OpenRouter.

## Menjalankan proyek
Proyek memakai Expo SDK 58. Backend tRPC berada pada port 3000 dan Metro/Preview pada 8081; keduanya dikelola runtime Mobile Dev Manus. Untuk pemeriksaan lokal gunakan `pnpm check`, `pnpm lint`, dan `pnpm test`.

## Android release
Aset dan konfigurasi Android disiapkan dalam source. Untuk APK personal atau AAB Play Store, pemilik proyek memulai build dan signing dari Dashboard Manus agar kredensial build yang terdaftar dipakai. Keystore pribadi tidak disimpan di repository. Belum ada file APK release yang dibuat dalam source ini.
