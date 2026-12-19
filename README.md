# Lyric Studio V3.7

Buka `index.html` di browser (disarankan Chrome atau Edge), atau jalankan `npx serve` di folder ini.

- `index.html`: kerangka halaman
- `style.css`: tampilan, mobile-first dengan navigasi tab
- `core.js`: state, tema, audio, waktu, parsing lirik, ukuran kanvas
- `engine.js`: latar, template teks, loop render
- `deck.js`: tata letak bersama (kotak pemutar, lirik, logo, zona aman), 6 gaya pemutar (Kartu, Kaset, Piringan hitam, CD, Minimal, Lower-third), judul dengan marquee, layar awal dan kartu penutup, serta watermark logo dan teks
- `viz.js`: analisis audio (bass 30 sampai 150 Hz, spektrum 64 pita), visualizer (radial, gelombang, spektrum tepi, debu, kilatan), dan deteksi reff
- `features.js`: ekspor video, UI, sinkron ketuk, cover, editor baris, latar kustom, watermark, preset dan proyek, bantuan AI, serta Auto lirik dan Auto sinkron (Whisper di Web Worker + penyelarasan teks ke waktu)
- `wave.js`: editor gelombang suara (penanda baris yang bisa ditarik, waktu kata, dengar sekitar penanda)
- `source.js`: pencarian lirik berwaktu (LRCLIB), lirik ditempel langsung sebagai teks (format LRC, SRT, VTT, atau teks biasa dikenali otomatis), dan koreksi waktu terhadap musik
- `app.js`: navigasi tab dan inisialisasi

Skrip dimuat sebagai script biasa dan berbagi satu scope, jadi urutan di `index.html` harus dipertahankan. Bantuan AI hanya aktif di dalam Claude.

Auto lirik dan Auto sinkron memakai Whisper (transformers.js) dari CDN dan model dari Hugging Face, jadi perlu internet saat pertama kali. Disarankan membuka lewat server lokal (`npx serve`) di Chrome atau Edge.

V3.2: waktu per kata dan waktu vokal selesai disimpan per baris (Auto lirik dan Auto sinkron), dipakai oleh Karaoke dan Word-track serta untuk menghilangkan baris saat vokal berhenti. Editor baris menandai baris yang kurang cocok dengan suara, ada tombol geser semua waktu, dan opsi saring vokal sebelum didengarkan.

V3.3: editor gelombang di tab Lirik. Urutan skrip: core, engine, features, wave, app.

V3.4: Typewriter dan Handwriting juga mengikuti waktu kata (selain Karaoke dan Word-track).

V3.5: Auto lirik lebih aman di HP (model tiny dan waktu per kalimat bawaan, batas waktu, tombol Batalkan, model dilepas dari memori setelah selesai, dan tidak lagi berpindah ke thread utama bila worker mati di tengah jalan).

V3.6: model small diblokir di HP berRAM kecil (penyebab crash), batas waktu HP maksimal 4 menit. Alur disarankan untuk lirik lengkap: buat dengan model small di komputer, simpan proyek, lalu buka di HP.

V3.7: Cocokkan musik dan lirik. Urutan skrip: core, engine, features, wave, source, app.

V3.7.1: kotak Cocokkan musik dan lirik memakai kotak teks langsung (tidak lagi lewat file). Teks yang ditempel bisa diedit dulu, label seperti [Chorus] dibuang otomatis, dan hasil LRCLIB juga masuk ke kotak itu sebelum dipakai.

V3.8: urutan skrip menjadi core, engine, deck, features, wave, source, viz, app.
- Tata letak bersama: tinggi pemutar, posisi lirik, bingkai kamera, kotak sentuh, dan logo kini dihitung dari satu fungsi (`pRect`, `reserve`, `wmRect` di deck.js), jadi tiap gaya pemutar tidak menimpa lirik.
- Pemutar: Kaset (roda pita berubah mengikuti progres), Piringan hitam (jarum turun saat diputar), CD (kilau pelangi), Minimal, Lower-third. Putaran dihitung dari waktu lagu, jadi tetap konsisten saat digeser dan saat ekspor.
- Judul: huruf, rata, posisi, ukuran, marquee, layar awal, kartu penutup, dan cover kosong berupa ikon nada atau huruf pertama.
- Watermark: teks, transparansi, bentuk logo, mode Tetap, Pindah sudut, atau Awal dan akhir. Zona aman TikTok, Reels, dan Shorts (angka perkiraan di `SAFE` pada deck.js).
- Audio: `fftSize` 2048, jadi deteksi beat memakai bass sungguhan (sebelumnya bin 170 sampai 1000 Hz). Efek beat bisa terasa sedikit berbeda dari V3.7.
- Visualizer dan reaksi reff: lihat Latar. Semua elemen mati secara bawaan.

V3.9: tampilan baru bergaya kaca cair (liquid glass). Kartu dan tab kaca buram dengan bingkai yang membias, latar aurora empat warna yang bergerak pelan (hanya di layar lebar, dimatikan bila perangkat meminta gerak dikurangi), tombol dan slider bergradasi (koral, ungu, biru), serta mode terang yang ikut pengaturan perangkat. Hanya style.css dan app.js (isi slider) yang berubah untuk halaman.
Di video: panel pemutar kini kaca bergradasi (tanpa blur, tetap ringan), progres bergradasi, dan latar mendapat cahaya kedua dari warna pendamping tema (warna aksen digeser sekitar 50 derajat). Bila tidak suka, hapus blok `g3` di fungsi `bg()` pada engine.js.


V3.9.1: unduhan model Auto lirik kini menampilkan MB terunduh, kecepatan, dan perkiraan sisa waktu. Bila lebih dari 10 detik tanpa data atau kecepatan di bawah sekitar 0,15 MB/dtk, muncul saran memakai model tiny atau base. Ukuran tiap model tertulis di pilihan. Bila halaman dibuka langsung dari file, ada catatan bahwa model mungkin diunduh ulang tiap kali (pakai npx serve).

V3.9.2 dan V3.9.3: tata letak layar lebar (900px ke atas). Hanya `style.css`, `app.js` (bagian akhir), dan satu baris `<section id="dock">` di `index.html` yang berubah. Tampilan HP tidak berubah.
- Rel tab vertikal di kiri (ikon dan label), Ekspor menjadi tombol utama di dasar rel. Pratinjau di tengah, pengaturan di kanan dan digulir sendiri, jadi halaman tidak memanjang.
- Tinggi pratinjau mengikuti tinggi layar. Bingkai hitam mengikuti lebar videonya (9:16, 1:1, 4:5, 16:9).
- Judul kartu bisa ditekan untuk melipat atau membuka. Kartu Cocokkan musik, Impor dari link, Posisi elemen, Zona aman, dan Watermark terlipat bawaan (daftar `SHUT` di `app.js`).
- Editor gelombang pindah menjadi timeline di bawah pratinjau (hanya di layar lebar). Terbuka bawaan bila tinggi layar 860px atau lebih, selain itu terlipat. Di HP kartunya kembali ke tab Lirik, tepat sebelum Editor baris. Semua id dan fungsinya tidak berubah.
- Tombol ghost dibuat netral, gradasi dipakai untuk aksi utama saja. Bilah progres yang seharusnya tersembunyi (atribut hidden) kini benar-benar tersembunyi.
