# DESIGN.md: BelajarKita Student Notebook System

## 1. Design Read & Identitas Produk

`Reading this as: Platform Belajar LMS & Simulasi Tryout CBT for Pelajar SMA, Pejuang UTBK-SNBT/Mandiri PTN, dan Peserta OSN, in a Student Notebook (editorial paper, bold ink, electric violet & mint highlighter) style, dial ENERGY 2 / RHYTHM 3 / MOTION 1.`

* **Subjek & Audiens**: Ruang belajar digital khusus pelajar SMA (Kelas 10-12), pejuang UTBK-SNBT & Ujian Mandiri PTN, serta peserta Olimpiade Sains Nasional (OSN).
* **Referensi Visual**: Adaptasi Web (Desktop + Mobile) dari konsep *Ronas IT E-learning Mobile App UI (#26100673)*. Di layar HP (`< 768px`), ergonomi dan komposisi mengikuti referensi secara langsung; di layar Desktop (`>= 1024px`), kanvas diperluas secara proporsional agar nyaman dipakai membaca materi panjang dan latihan soal CBT.
* **Dial Liveliness**: `Dial: ENERGY 2 / RHYTHM 3 / MOTION 1`
* **Catatan Resolusi `R-37`**: Pemilik menyetujui mempertahankan stiker kapsul topik miring pada Hero referensi Ronas IT dengan menjadikannya tautan filter kategori interaktif nyata (`<Link to="/learn?...">`, lolos `R-09` dan `R-26`).

## 2. Token Warna & Kontras Terverifikasi (`R-25`, `R-29`)

Palet aktif dibatasi ketat pada netral kertas-tinta + 1 warna brand utama (Electric Violet) + 1 aksen sorotan stabilo (Mint Highlighter), dilengkapi warna kartu subjek sekunder terukur:

| Token | Hex (Light) | Hex (Dark) | Fungsi & Kontras Terverifikasi |
|---|---|---|---|
| `--notebook-paper` | `#FFFFFF` | `#0E0F14` | Kanvas utama ruang baca & kartu bersih |
| `--notebook-sheet` | `#F4F5FA` | `#171922` | Baris *Materi & Latihan*, sidebar belajar, chip filter nonaktif |
| `--notebook-ink` | `#000000` | `#F8FAFC` | Teks utama & chip filter aktif (`21.00:1` di atas `#FFFFFF`) |
| `--notebook-muted` | `#52525E` | `#A1A1B5` | Metadata waktu, keterangan sekunder (`7.06:1` di atas `#F4F5FA`) |
| `--notebook-violet` | `#6044FF` | `#8044FF` | Aksi utama & badge kategori (`#FFFFFF` di atas `#6044FF` = `5.57:1`) |
| `--notebook-stage` | `#8044FF` | `#6044FF` | Panggung Hero *Student Onboarding* (`#FFFFFF` di atas `#8044FF` = `5.01:1`) |
| `--notebook-mint` | `#A0FF83` | `#A0FF83` | Kartu kursus unggulan & highlight stabilo (`#000000` di atas `#A0FF83` > `17.5:1`) |
| `--notebook-pink` | `#ED9AFF` | `#ED9AFF` | Kartu kursus kedua & coretan stabilo (`#000000` di atas `#ED9AFF` = `10.67:1`) |
| `--notebook-lavender` | `#E9D5FF` | `#E9D5FF` | Kartu kursus ketiga (`#000000` di atas `#E9D5FF` > `15.0:1`) |

## 3. Alasan Satu Baris untuk Setiap Keputusan Utama (`R-31`)

* **Mengapa palet warna ini?** Meniru kontras tinta hitam tajam di atas kertas buku catatan dengan sorotan stabilo pelajar agar mata tahan membaca materi panjang dan titik fokus langsung terlihat.
* **Mengapa layout ini?** Menggunakan Bottom Navigation 4-tab dan kartu horizontal di HP agar mudah dijangkau satu jempol seperti referensi Ronas IT, serta Single Study Sidebar di desktop yang menghilang saat membaca materi atau ujian CBT.
* **Mengapa tipografi ini?** Memasangkan `Plus Jakarta Sans` tebal ber-tracking rapat untuk tajuk yang berkarakter dengan `Inter` dan `tabular-nums` untuk keterbacaan soal, rumus, dan penghitung waktu ujian.
* **Mengapa skala jarak (spacing) ini?** Memadatkan jarak daftar baris pelajaran (`12px`) agar mudah dipindai, namun melapangkan ruang baca materi dan antar-seksi (`32px-64px`) agar ritme visual bernapas (`RHYTHM 3`).
* **Mengapa variasi kartu ini?** Membedakan kursus prioritas yang sedang dipelajari (kartu warna blok solid besar) dari daftar bab dan latihan harian (baris ringkas `#F4F5F7`) agar halaman tidak penuh grid kartu seragam (`R-14`).
* **Mengapa ilustrasi & ikon ini?** Memakai coretan stabilo SVG, badge lingkaran sketsa pelajaran, dan diagram SVG materi asli (tabel kebenaran, diagram Venn, kurva, diagram gaya) yang menjelaskan isi pelajaran secara langsung (`R-04`, `R-22`).
* **Mengapa aksen frosted glass pada Login & Register?** Mengangkat kartu formulir autentikasi dan ringkasan studi sebagai titik fokus utama di atas panggung warna buku catatan (dibatasi ketat pada maksimal 2 elemen sesuai `R-10`, dengan input dalam tetap solid kontras tinggi sesuai `R-25`).
