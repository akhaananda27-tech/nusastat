# NusaStat — Portal Statistik Indonesia

[![NusaStat on make.fun](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?ref=jfeejy4f)
[![Rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/akhaananda27-tech/nusastat/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?ref=jfeejy4f)
[![Reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/akhaananda27-tech/nusastat/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?ref=jfeejy4f)

**NusaStat** adalah portal statistik Indonesia yang independen: penduduk, ekonomi, kesehatan, dan pendidikan — angka resmi terbaru dengan sumber dan tahun yang jelas, siap dipakai untuk belajar, bekerja, dan mengambil keputusan.

Dibuat untuk bounty [Make the best national statistics site](https://make.fun/bounty/best-national-statistics-site-20261126-0539?ref=jfeejy4f) di make.fun.

## Yang ada di situs ini

- **Beranda** — kartu indikator utama (penduduk, PDB, inflasi, pengangguran, kemiskinan) plus grafik tren penduduk dan PDB 2019–2024.
- **Penduduk** — pertumbuhan penduduk, struktur umur (donat), dan tabel 10 provinsi terbesar.
- **Ekonomi** — pertumbuhan & PDB per sektor, plus tab perdagangan (ekspor, impor, surplus) dan tenaga kerja.
- **Kesehatan** — harapan hidup, tren stunting 2019–2024, fasilitas dan tenaga kesehatan.
- **Pendidikan** — melek huruf, lama sekolah, dan partisipasi sekolah per jenjang.
- **Daerah** — tabel provinsi yang bisa dicari, difilter per pulau, dan diurutkan per kolom.
- **Metodologi** — dari mana setiap angka berasal dan bagaimana membacanya.

Semua angka adalah statistik resmi Indonesia (BPS dan Kementerian Kesehatan), masing-masing berlabel sumber dan tahun. Pemilih tahun di setiap halaman mengubah kartu indikator dan grafik tren ke tahun yang dipilih (2019–2024).

## Cara menjalankan

Situs ini file statis tanpa build step — cukup sajikan folder `app/` dengan server statis apa pun:

```sh
cd app && python3 -m http.server 8080
```

Lalu buka http://localhost:8080. Situs bekerja tanpa jaringan: semua grafik digambar sebagai SVG dari data di `app/data.js`, tanpa pustaka eksternal.

## Struktur

- `app/index.html` — satu halaman, dirutekan lewat hash (`#/penduduk`, `#/ekonomi`, …)
- `app/data.js` — semua angka statistik beserta sumber dan tahunnya
- `app/charts.js` — pembangun grafik SVG (garis, batang, donat)
- `app/views.js` — router hash dan satu renderer per halaman
- `app/main.js` — bootstrap
- `app/style.css` — desain asli NusaStat (navy, teal, amber)
- `screenshots/` — 4 tangkapan layar asli situs ini (desktop + ponsel)
- `main.ts` — program entri: menyalin `app/` dan `screenshots/` ke output dan menulis `dossier.json`

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Lisensi

MIT — lihat [LICENSE](LICENSE).
