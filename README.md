# RANTING Musik

Pembuat musik milik sendiri, gratis, tanpa langganan dan tanpa API berbayar.
Lagu dikomposisi prosedural langsung di browser (Web Audio API) dari prompt,
genre, mood, tempo, durasi (sampai 7 menit), dan lirik opsional.

Fitur: Mode Sederhana/Profesional, karakter suara vokal sintetis bersenandung
(termasuk Serak Basah Emosional), karakter musik, mixing, preset, pemutar
dengan visualizer dan karaoke lirik, riwayat di browser perangkat,
ekspor/impor cadangan, unduh WAV dan MP3, PWA yang bisa dipasang.

Batasan jujur: vokal sintetis bersenandung, belum vokal manusia yang
mengucapkan lirik. Rencana peningkatan hanya jalur gratis/open-source lokal.

Situs statis murni (HTML/CSS/JS), tanpa build step dan tanpa server.
Encoder MP3 memakai lamejs (LGPL) yang dibundel lokal di `lame.min.js`.
