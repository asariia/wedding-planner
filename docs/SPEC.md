# 💍 Wedding Planner — Spec Kasar v0.1

> Status: **draft**, buat didiskusiin bareng. Coret, tambah, komen aja.
> Referensi: spreadsheet wedding planner (12 tab) → kita ubah jadi web app yang lebih enak dipakai.

## 1. Ide Besar

Spreadsheet wedding planner itu lengkap tapi **ribet dibuka di HP**, rumus gampang rusak (`#REF!`), dan susah dipakai bareng pasangan/keluarga.
Kita bikin versi web-nya: semua fitur yang sama, tapi **mobile-first, estetik, dan seru dipakai**.

**Target user:** pasangan Gen Z/milenial muda (22–30 th) yang lagi nyiapin nikah, budget-conscious, kebanyakan buka dari HP.

**Tagline (draft):** _"Nikah tetap chill, semua ke-track."_

## 2. Vibe & Gaya Visual (Gen Z)

| Aspek       | Arah                                                                                     |
| ----------- | ---------------------------------------------------------------------------------------- |
| Warna       | Pastel hangat (blush pink, butter yellow, sage) + aksen gelap (ink/ungu tua) biar kontras |
| Font        | Judul: serif ekspresif besar (mis. _Instrument Serif_ / _Fraunces_). Isi: sans bersih (_Inter_ / _Geist_) |
| Layout      | **Bento grid**, card rounded besar, banyak whitespace                                     |
| Detail      | Sticker/emoji 💍✨🌸, ikon garis tipis, sedikit animasi (hover, scroll reveal), marquee teks |
| Copywriting | Santai, bahasa Indonesia sehari-hari, boleh sedikit campur English ("on track", "slay")   |
| Wajib       | Mobile-first, dark mode friendly, cepat dibuka                                            |

## 3. Landing Page (`/`)

Urutan section dari atas ke bawah:

1. **Navbar** — logo, link (Fitur, Cara Kerja, FAQ), tombol `Mulai Gratis`.
2. **Hero** — headline besar + subjudul + CTA `Mulai Planning` / `Lihat Demo`. Visual: mockup HP berisi dashboard (countdown H-, progress, budget). Sticker floating.
3. **Marquee** — teks jalan: _Budget • Checklist • Vendor • Tamu • Seserahan • Hari H •_
4. **Pain point** — "Spreadsheet nikah lo kayak gini?" → 3 card masalah (rumus error, ribet di HP, susah share ke pasangan).
5. **Fitur (bento grid)** — 1 card per modul di bagian 4, masing-masing dengan preview mini (progress bar, angka, list).
6. **Cara kerja** — 3 langkah: Isi tanggal & budget → Centang checklist → Hari H santai.
7. **Countdown teaser** — input tanggal nikah → langsung tampil "H-123" (interaktif, tanpa login).
8. **Testimoni / social proof** — card gaya chat/tweet (sementara pakai dummy, tandai jelas sebagai contoh).
9. **FAQ** — accordion (gratis? bisa berdua? data aman? bisa export?).
10. **CTA penutup + Footer.**

## 4. Modul Fitur (dari spreadsheet)

Setiap modul = 1 halaman di app, bisa dikerjakan terpisah oleh 1 orang.

| #  | Modul                     | Dari tab sheet                                   | Isi utama                                                                                           | Prioritas |
| -- | ------------------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------- | --------- |
| M0 | **Landing Page**          | —                                                | Section di bagian 3                                                                                 | P0        |
| M1 | **Dashboard**             | ringkasan semua tab                              | Countdown H-, total progress checklist, budget vs actual, shortcut ke modul                         | P0        |
| M2 | **Wedding Checklist**     | Wedding Checklist (120 item)                     | Kategori (Persiapan Awal, Legal, dll), status Belum/On Progress/Selesai, deadline, H-, PIC, vendor   | P0        |
| M3 | **Budget Planner**        | Wedding Budget Planner                           | Target budget, item per kategori, plan vs actual, DP, terbayar, sisa tagihan, jatuh tempo, status   | P0        |
| M4 | **Guest List & RSVP**     | List Tamu                                        | Nama, pihak (CPP/CPW), hubungan, jenis undangan (Cetak/Digital, Sesi 1/2), checklist hadir          | P1        |
| M5 | **Vendor Hub**            | Vendors Contact List, Venue Options, Catering Option | Daftar vendor per kategori (Venue, MUA, Catering, FG…), kontak/IG, paket, harga, **compare side-by-side**, tandai pilihan final | P1 |
| M6 | **Administrasi Nikah**    | Administrasi                                     | Checklist dokumen KUA (N1–N10, KTP, KK, dll) per CPP & CPW                                          | P1        |
| M7 | **Pre-Wedding & Lamaran** | Pre Wedding Check List                           | Foto prewed, lamaran, pengajian, treatment — budget vs actual per acara                             | P2        |
| M8 | **Seserahan Tracker**     | Seserahan Tracker                                | Kategori (Mahar, Prayer set, Make up, Skincare…), budget/actual, status beli                        | P2        |
| M9 | **Self-care & Persiapan** | Bride Preparation, Preparation Options           | Treatment/olahraga + frekuensi, konseling pranikah, gym; tracker per sesi                           | P2        |
| M10| **Checklist Hari H**      | Checklist Hari H (70 item)                       | Barang bawaan bride & groom, sudah disiapkan / sudah masuk tas, PIC pembawa, lokasi tas             | P2        |

**P0** = wajib ada di versi pertama · **P1** = setelah P0 jalan · **P2** = nice to have.

## 5. Pembagian Tugas (isi nama kalian)

| Modul                 | PIC     | Branch                    | Status      |
| --------------------- | ------- | ------------------------- | ----------- |
| M0 Landing Page       | _______ | `fitur/landing-page`      | Belum mulai |
| M1 Dashboard          | _______ | `fitur/dashboard`         | Belum mulai |
| M2 Wedding Checklist  | _______ | `fitur/checklist`         | Belum mulai |
| M3 Budget Planner     | _______ | `fitur/budget`            | Belum mulai |
| M4 Guest List         | _______ | `fitur/guest-list`        | Belum mulai |
| M5 Vendor Hub         | _______ | `fitur/vendor`            | Belum mulai |
| M6 Administrasi       | _______ | `fitur/administrasi`      | Belum mulai |
| M7 Pre-Wedding        | _______ | `fitur/pre-wedding`       | Belum mulai |
| M8 Seserahan          | _______ | `fitur/seserahan`         | Belum mulai |
| M9 Self-care          | _______ | `fitur/self-care`         | Belum mulai |
| M10 Checklist Hari H  | _______ | `fitur/hari-h`            | Belum mulai |

**Shared (dikerjakan duluan, 1 orang):** design system (warna, font, komponen Button/Card/ProgressBar/Checkbox/Table), layout app (sidebar/bottom nav), dan format data.

## 6. Struktur Halaman

```
/                    → Landing page
/app                 → Dashboard
/app/checklist       → M2
/app/budget          → M3
/app/tamu            → M4
/app/vendor          → M5
/app/administrasi    → M6
/app/pre-wedding     → M7
/app/seserahan       → M8
/app/self-care       → M9
/app/hari-h          → M10
```

## 7. Hal yang Perlu Diputuskan

- [ ] **Simpan data di mana?** Opsi cepat: localStorage dulu (tanpa login). Opsi lanjut: Supabase (login + bisa share ke pasangan).
- [ ] **Perlu login di versi pertama?**
- [ ] **Nama produk** (draft: _"Wedding Planner"_ → cari yang lebih catchy).
- [ ] **Data default:** isi otomatis checklist & dokumen dari spreadsheet (120 checklist, dokumen KUA, 70 barang hari H)?
- [ ] **Export** ke Excel/PDF perlu atau tidak?
