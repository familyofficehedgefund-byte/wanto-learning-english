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

**Suara:** Expo Speech Recognition mengenali ujaran bahasa Inggris (`en-US`); Expo Speech memilih runtime voice `id-ID` yang tersedia pada perangkat dan mengutamakan label pria/Jakarta jika engine mengeksposnya. Bila label khusus tidak ada, gunakan voice Indonesia yang tersedia, pitch sedikit lebih rendah, dan rate moderat. Pemilihan gender dan aksen Jakarta tidak bisa dijamin oleh aplikasi bila engine Android tidak menyediakan pilihan yang sesuai. Prompt lisan meminta jawaban ringkas, ejaan rapi, tanpa filler/ulangan dan tanpa Markdown; pembersih teks menghapus dekorasi Markdown umum sebelum dibacakan.

**Tipografi:** sans sistem perangkat; judul tegas, label ringkas, dan body 14–16 px dengan kontras terbaca.

**Inti brand:** pelatih bahasa Inggris akrab untuk penutur Indonesia yang membuat latihan bicara terasa seperti ngobrol; hangat, percaya diri, playful. Nada memakai “gue/lu” secukupnya, penjelasan singkat, dan humor ringan tanpa hinaan.

## Struktur runtime
- `app/(tabs)`: Beranda, Tutor, Latihan Harian, dan Setelan.
- `lib/openrouter.ts`: permintaan chat OpenRouter, prompt tutor, parsing respons, serta error aman; voice-only memakai instruksi dan batas generasi khusus jawaban lisan.
- `lib/speech-voice.ts`: memilih voice Indonesia dari daftar TTS perangkat secara runtime dan membersihkan markup dasar sebelum pembacaan.
- `lib/local-store.ts`: key disimpan dengan SecureStore pada Android/iOS dan localStorage hanya untuk Web Preview; model, riwayat teks singkat, dan streak di AsyncStorage.
- `shared/lessons.ts` dan `server/lessons.ts`: konten latihan statis bersama yang disediakan lewat tRPC tanpa menulis ke database.
- Dalam voice-only, hasil final dan giliran percakapan disimpan hanya di `voiceHistoryRef` selama panggilan aktif; tidak ditambahkan ke daftar pesan UI dan tidak ditulis ke AsyncStorage. Hang-up atau error mengosongkan konteks. Ujaran yang dikenali tetap dikirim sebagai isi request langsung ke OpenRouter agar AI dapat menjawab; backend aplikasi tidak menerima transcript. Mode teks terpisah menampilkan dan menyimpan riwayat chat-nya sendiri.
- TTS menggunakan `Speech.getAvailableVoicesAsync()` dan `Speech.speak()` dengan locale `id-ID`; gender/aksen aktual dan ketersediaannya dikendalikan oleh engine serta voice yang terpasang pada perangkat.
- Model default `openrouter/free`, dapat diubah dengan model ID lain di Setelan.

## Privasi
Jangan menaruh API key di server, environment build, project secrets, analitik, atau riwayat chat. Jangan mencetak key ke log atau memasukkannya ke pesan kesalahan. Panggilan voice tidak membuat transkrip/log lokal dan konteks memorinya dibuang saat panggilan selesai. Audio pengenalan dapat diproses oleh layanan speech sistem/provider perangkat, dan teks ujaran dikirim langsung ke OpenRouter; jangan menjanjikan pemrosesan sepenuhnya lokal. Server hanya mengirim prompt latihan umum; riwayat teks dan progres tetap lokal.

## Android
Gunakan identitas, stack, dan jalur native starter. Aset launcher/splash disiapkan di dalam proyek. Pemilik memulai signing/build APK atau AAB lewat Dashboard Manus; jangan menjalankan `eas build` atau mengekspor private keystore dari Sandbox.
