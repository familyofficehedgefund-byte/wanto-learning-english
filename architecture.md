# Arsitektur & Desain — Wanto Learning English

## Gambaran produk
Aplikasi latihan percakapan bahasa Inggris untuk penutur Indonesia. Frontend memakai starter Expo Router, React Native, dan TypeScript; backend Express/tRPC menyediakan katalog latihan harian publik. Permintaan AI dikirim langsung dari perangkat ke OpenRouter memakai API key milik pengguna. Backend dan database aplikasi tidak menerima API key maupun riwayat percakapan.

## Arah desain
**Gerakan visual:** *Midnight call studio*—ruang belajar gelap yang terasa seperti panggilan malam santai.

**Prinsip inti:** interaksi mengutamakan bicara dan penggunaan satu tangan; koreksi membantu tanpa mempermalukan; status privasi/koneksi terlihat jelas; tata letak mengikuti safe area dan layar ponsel kecil.

**Warna:** navy hampir hitam `#090B12` memberi fokus; panel ink `#121722` dan `#1A2230` membedakan lapisan; mint-cyan `#63E4D0` menandai aksi belajar; periwinkle `#A79BFF` memberi aksen tutor; abu-biru meredam teks sekunder.

**Tata letak:** layar portrait disusun vertikal, diselingi kartu latihan dan dock empat tab tetap (Beranda, Tutor, Latihan, Setelan). Konten memakai scroll dan tinggi fleksibel agar tidak terpotong.

**Elemen khas:** avatar tutor anime dengan halo cyan, pill status mikrofon/koneksi, serta kartu koreksi yang memisahkan kalimat asli dan versi yang lebih natural.

**Interaksi dan gerak:** Tutor dibuka dalam panggilan suara voice-only; avatar dan waveform menandai mendengar, berpikir, dan berbicara tanpa subtitle atau balon transkrip. Ucapan final dikirim otomatis, jawaban dibacakan, lalu mikrofon siap untuk giliran berikutnya. Tombol ikon membuka mode teks sebagai pilihan terpisah dengan transkrip dan status yang terbaca.

**Tipografi:** sans sistem perangkat; judul tegas, label ringkas, dan body 14–16 px dengan kontras terbaca.

**Inti brand:** pelatih bahasa Inggris akrab untuk penutur Indonesia yang membuat latihan bicara terasa seperti ngobrol; hangat, percaya diri, playful. Nada memakai “gue/lu” secukupnya, penjelasan singkat, dan humor ringan tanpa hinaan.

## Struktur runtime
- `app/(tabs)`: Beranda, Tutor, Latihan Harian, dan Setelan.
- `lib/openrouter.ts`: permintaan chat OpenRouter, prompt tutor, parsing respons, serta error aman.
- `lib/local-store.ts`: key disimpan dengan SecureStore pada Android/iOS dan localStorage hanya untuk Web Preview; model, riwayat singkat, dan streak di AsyncStorage.
- `shared/lessons.ts` dan `server/lessons.ts`: konten latihan statis bersama yang disediakan lewat tRPC tanpa menulis ke database.
- Pengenalan suara memakai Expo Speech Recognition (`en-US`). Dalam voice-only, hasil final masuk ke konteks percakapan lokal tanpa dirender; jawaban dibacakan dengan Expo Speech lalu pengenalan suara diaktifkan lagi selama panggilan berjalan. Mode teks terpisah menampilkan riwayat dan tetap mendukung pengeditan transkrip sebelum dikirim.
- Model default `openrouter/free`, dapat diubah dengan model ID lain di Setelan.

## Privasi
Jangan menaruh API key di server, environment build, project secrets, analitik, atau riwayat chat. Jangan mencetak key ke log atau memasukkannya ke pesan kesalahan. Server hanya mengirim prompt latihan umum; key, chat, dan progres disimpan lokal.

## Android
Gunakan identitas, stack, dan jalur native starter. Aset launcher/splash disiapkan di dalam proyek. Pemilik memulai signing/build APK atau AAB lewat Dashboard Manus; jangan menjalankan `eas build` atau mengekspor private keystore dari Sandbox.
