# 💍 Wedding Planner — Spec Keseluruhan v1.0

> **Status:** draft untuk didiskusikan tim. Detail tiap modul akan dipecah jadi spec sendiri (`docs/modules/*.md`) saat mulai dikerjakan.
> **Referensi:** spreadsheet wedding planner 12 tab (Administrasi, Budget, Checklist, Pre Wedding, Seserahan, Vendor, Venue, Catering, List Tamu, Preparation, Bride Preparation, Checklist Hari H).

---

## 1. Ringkasan Produk

Web app wedding planner untuk **calon pengantin (bride / groom to be)** yang mengubah spreadsheet persiapan nikah menjadi aplikasi yang **rapi, responsif di HP & desktop, dan bisa dipakai berdua dengan pasangan**.

**Masalah yang diselesaikan**

| Di spreadsheet                                        | Di web app                                               |
| ----------------------------------------------------- | -------------------------------------------------------- |
| Rumus gampang rusak (`#REF!`), harus "Make a copy"    | Perhitungan otomatis, data per akun                      |
| 25+ kolom, susah dibuka di HP                          | Tampilan card di mobile, tabel di desktop                |
| 12 tab terpisah, angka tidak saling nyambung           | Modul terhubung: vendor → budget → checklist → dashboard |
| Susah kolaborasi dengan pasangan                       | Satu "wedding" bisa diakses berdua                      |

**Tagline (draft):** _"Nikah tetap chill, semua ke-track."_

---

## 2. Pengguna

| Role                   | Deskripsi                                                     | Bisa apa                                         |
| ---------------------- | ------------------------------------------------------------- | ------------------------------------------------ |
| **Owner** (bride/groom) | Yang pertama membuat akun & wedding                           | Semua akses, undang pasangan                     |
| **Partner**            | Pasangan yang diundang owner                                  | Semua akses yang sama dengan owner               |
| **PIC (non-user)**     | Keluarga/teman yang diberi tugas. **Cuma nama, tidak login.** | Muncul sebagai pilihan PIC di checklist & barang |

Saat daftar, user memilih **"Aku bride 👰"** atau **"Aku groom 🤵"**. Ini dipakai untuk:
- sapaan & tampilan (mis. Checklist Hari H menampilkan barang "Khusus Bride" / "Khusus Groom"),
- label **CPW** (calon pengantin wanita) & **CPP** (calon pengantin pria) di Administrasi dan Tamu.

---

## 3. Responsif (Mobile & Desktop)

**Prinsip: mobile-first.** Semua fitur harus bisa dipakai penuh di HP, desktop dapat layout yang lebih lega.

| Elemen        | Mobile (< 768px)                                     | Desktop (≥ 1024px)                                  |
| ------------- | ---------------------------------------------------- | --------------------------------------------------- |
| Navigasi app  | **Bottom nav** 5 item: Home, Checklist, Budget, Tamu, Lainnya | **Sidebar** kiri berisi semua modul             |
| Data list     | **Card** per item, swipe/tap untuk detail            | **Tabel** dengan kolom lengkap, sort & filter       |
| Form tambah/edit | **Bottom sheet** full-height                       | **Modal** / panel samping                           |
| Ringkasan     | Stat card ditumpuk vertikal, bisa di-scroll horizontal | Grid 3–4 kolom                                     |
| Compare vendor | Swipe antar opsi (1 opsi per layar)                 | Side-by-side 3–5 kolom                              |

Breakpoint mengikuti Tailwind: `sm 640` · `md 768` · `lg 1024` · `xl 1280`.
Wajib dites di lebar **360px** (HP kecil) dan **1440px**.

---

## 4. Peta Halaman (Sitemap)

```
PUBLIK
/                       Landing page
/masuk, /daftar         Auth
/onboarding             Setup awal wedding (sekali saja)

APP (butuh login)
/app                    Dashboard
/app/checklist          Wedding Checklist
/app/budget             Budget Planner
/app/vendor             Vendor Hub (kontak + compare venue/catering)
/app/tamu               Guest List
/app/administrasi       Dokumen nikah
/app/pre-wedding        Foto prewed, lamaran, pengajian
/app/seserahan          Seserahan & mahar
/app/self-care          Treatment, konseling, gym, dll
/app/hari-h             Checklist barang & kesiapan Hari H
/app/pengaturan         Profil, pasangan, PIC, tanggal & budget, export
```

---

## 5. Alur Utama

### 5.1 Onboarding (± 1 menit)
1. Daftar (email / Google).
2. Pilih role: bride / groom. Isi nama sendiri & nama pasangan.
3. **Tanggal pernikahan** (boleh "belum tahu").
4. **Target budget** (boleh dilewati).
5. Estimasi jumlah tamu.
6. Selesai → data default otomatis terisi (checklist 120 item, dokumen nikah, kategori budget, barang Hari H) → masuk Dashboard.

### 5.2 Pemakaian harian
Dashboard → lihat "to-do minggu ini" (berdasarkan H-) → centang / update → angka di dashboard ikut berubah.

### 5.3 Undang pasangan
Pengaturan → "Undang pasangan" → kirim link → pasangan daftar → otomatis tergabung di wedding yang sama.

---

## 6. Modul

Prioritas: **P0** wajib di rilis pertama · **P1** rilis kedua · **P2** nice to have.

### M1 · Dashboard — P0
Ringkasan semua modul dalam satu layar.
- Countdown **H-** ke hari pernikahan.
- Progress checklist (selesai / total, per kategori).
- Budget: target, total rencana, terpakai, terbayar, sisa tagihan.
- **Tagihan jatuh tempo terdekat** (dari Budget).
- **To-do minggu ini** (checklist dengan deadline dekat).
- Ringkasan tamu (total undangan, per pihak).
- Shortcut ke semua modul.

### M2 · Wedding Checklist — P0
_Sheet: Wedding Checklist (120 item)._

**Kategori default:** Persiapan Awal · Legal & Administrasi · Venue & Acara · Dokumentasi · Mahar & Cincin · Seserahan · Bride & Groom Attire · Beauty & Treatment · Keluarga & Wedding Party · Undangan & Tamu · Catering & Hidangan · Souvenir

| Field         | Tipe                                                                  |
| ------------- | --------------------------------------------------------------------- |
| Kategori      | pilihan (bisa tambah sendiri)                                         |
| Tugas         | teks                                                                  |
| Status        | Belum Mulai · Cari Referensi · Hubungi Vendor · On Progress · Selesai |
| Deadline      | tanggal → **H- dihitung otomatis**                                    |
| PIC           | pilih dari daftar PIC                                                  |
| Vendor        | link ke Vendor Hub (opsional)                                          |
| Catatan       | teks                                                                  |

Fitur: filter per kategori/status/PIC, tampilan "minggu ini" & "terlambat", tambah/hapus item custom.

### M3 · Budget Planner — P0
_Sheet: Wedding Budget Planner._

**Kategori default:** Administrasi & Legal · Venue · Catering · Dekorasi · Dokumentasi · MUA & Beauty · Attire Bride & Groom · Cincin · Seserahan · Undangan · Souvenir · Entertainment · Transportasi · Akomodasi · Kebutuhan Keluarga · Kebutuhan Hari H · Vendor & Crew · Dana Darurat · Lainnya

| Field            | Tipe / Rumus                                  |
| ---------------- | --------------------------------------------- |
| Kategori, Item   | teks                                          |
| Vendor           | link ke Vendor Hub                            |
| Qty × Harga satuan | angka → **Budget plan** otomatis            |
| Actual cost      | angka                                         |
| Selisih          | `budget plan − actual` (otomatis)             |
| DP, Total terbayar | angka                                       |
| Sisa pembayaran  | `actual − terbayar` (otomatis)                |
| Jatuh tempo      | tanggal                                       |
| Status bayar     | Belum Dibayar · DP · Lunas                    |
| Metode bayar     | Cash · Transfer · lainnya                     |
| Catatan          | teks                                          |

**Ringkasan atas:** Target budget · Total plan · Total actual · Total terbayar · Sisa tagihan · Sisa target.
Semua angka format **Rupiah** (`Rp35.000.000`, singkat `35jt` di mobile).

### M4 · Vendor Hub — P1
_Sheet: Vendors Contact List, Venue Options, Catering Option._

**Kategori vendor:** Venue · MUA · Attire / Busana · MC & WO · Dekorasi · Catering · Foto/Video/WCC · Entertainment · Akomodasi / Rent Car · Undangan · Souvenir · Hiasan Seserahan · Hiasan Mahar

- **Daftar kontak:** nama, kontak (WhatsApp — tombol langsung chat), sosial media, paket, harga, catatan, foto/brosur, **tandai "Final Choice"**.
- **Compare Venue** (maks 5 opsi): kapasitas, lokasi, biaya venue, ceremony fee, F&B, rental, kebersihan, parkir, pajak & service, biaya tambahan, pros/cons.
- **Compare Catering**: minimal order, paket/menu, jenis penyajian, harga/pax × jumlah pax, stall/gubukan, meja buffet, total.
- Vendor yang jadi Final Choice bisa **"Masukkan ke Budget"** sekali klik.

### M5 · Guest List — P1
_Sheet: List Tamu._

| Field          | Tipe                                         |
| -------------- | -------------------------------------------- |
| Nama           | teks                                         |
| Pihak          | CPW · CPP                                    |
| Hubungan       | Keluarga · Teman Sekolah/Kuliah · Teman Kerja · lainnya |
| Jenis undangan | multi: Cetak · Digital · Sesi 1 · Sesi 2     |
| Sudah diundang | checkbox                                     |
| No. HP         | opsional                                     |

Ringkasan: total tamu, per pihak, per sesi, cetak vs digital. Import dari kontak/CSV = P2.

### M6 · Administrasi Nikah — P1
_Sheet: Administrasi._
Checklist dokumen dengan **tiga tampilan (tab): Semua · Calon Pengantin Pria · Calon Pengantin Wanita**. Di tiap tab dokumen hanya menampilkan satu status (Belum Mulai · Sedang Berproses · Selesai); tab Semua adalah gabungan keduanya — surat pengantar RT/RW, fotokopi KTP/KK/akta/ijazah, KTP orang tua & saksi, formulir N1–N10, pas foto, meterai, surat keterangan sehat, dll. Item kondisional (duda/janda, di bawah umur, nikah di luar domisili) ditandai sebagai _opsional_.

### M7 · Pre-Wedding & Lamaran — P2
_Sheet: Pre Wedding Check List._
Per acara (**Foto Prewed · Lamaran · Pengajian · Treatment**): daftar kebutuhan (venue, busana, MUA, konsumsi, dekorasi, dokumentasi, seserahan) dengan progress, link vendor, budget vs actual.

### M8 · Seserahan Tracker — P2
_Sheet: Seserahan Tracker._ **Spec detail: [`docs/modules/Spec-Seserahan-Tracker-02.md`](modules/Spec-Seserahan-Tracker-02.md)** (menggantikan ringkasan lama di sini).
Rangkaian Lamaran · Hari H · Balasan; item masuk box/nampan dengan PIC pembawa; status otomatis dari catatan pembelian (qty sebagian); maks 3 opsi produk; profil ukuran CPW/CPP; Prayer Set ikut agama penerima; mode kejutan. Mahar pindah ke M3 Budget.

### M9 · Self-care & Persiapan — P2
_Sheet: Bride Preparation, Preparation Options._
- **Jadwal treatment:** nama treatment, kategori, waktu/frekuensi (mis. "H-2 minggu", "1x/bulan"), tempat/produk, biaya, **tracker sesi 1x–7x**, status.
- **Opsi tempat:** Konseling pranikah · Gym · Treatment · Spa · Manicure Pedicure · Scaling gigi · Vaksin HPV (format sama seperti Vendor Hub).

### M10 · Checklist Hari H — P2
_Sheet: Checklist Hari H (70 item)._
**Kategori:** Dokumen & Barang Penting · Emergency Beauty Bride · Outfit Emergency · Personal Care · Khusus Bride · Khusus Groom · Makan & Kesehatan · Gadget · Keperluan Acara.

| Field             | Tipe                     |
| ----------------- | ------------------------ |
| Barang            | teks                     |
| Untuk             | Bride · Groom · Keduanya |
| Qty               | angka                    |
| Sudah disiapkan   | checkbox                 |
| Sudah masuk tas   | checkbox                 |
| PIC / pembawa     | pilih PIC                |
| Lokasi / tas      | teks                     |

Plus **"Final check pagi hari H"**: daftar singkat (cincin di PIC, mahar di area akad, HP & powerbank penuh, dll).

### Pengaturan — P0
Profil, role, nama pasangan, tanggal & target budget, **kelola daftar PIC**, undang pasangan, export data (P2), hapus akun.

---

## 7. Keterhubungan Antar Modul

```
Vendor Hub ──(final choice)──▶ Budget ──▶ Dashboard
     │                           ▲
     └──▶ Checklist (vendor)     │
Seserahan / Pre-Wedding / Self-care ──(total biaya)──┘
Checklist (deadline) ─────────────────────▶ Dashboard "to-do minggu ini"
Tanggal nikah ──▶ H- di semua modul
PIC ──▶ Checklist, Seserahan, Hari H
```

**Aturan budget:** biaya di Seserahan, Pre-Wedding, dan Self-care tampil di Budget sebagai kategori masing-masing (tidak diinput dua kali).

---

## 8. Model Data (garis besar)

```
User ─┬─ WeddingMember (role: owner/partner, side: bride/groom)
      │
Wedding (tanggal, target budget, estimasi tamu, nama pasangan)
  ├─ Pic
  ├─ ChecklistItem    → Pic?, Vendor?
  ├─ BudgetItem       → Vendor?
  ├─ Vendor           (kategori, finalChoice)
  │    └─ VendorComparison (venue/catering fields)
  ├─ Guest
  ├─ AdminDocument    (cppStatus, cpwStatus, deadline, pic, note)
  ├─ PreWeddingItem   (event)
  ├─ SeserahanItem    → Pic?
  ├─ SelfCareItem     (sessions[])
  └─ DayOfItem        → Pic?
```

Semua data milik **Wedding**, bukan User → otomatis bisa dibagi ke pasangan.

---

## 9. Non-Fungsional

- **Bahasa:** Indonesia (santai), istilah lokal (H-, CPP/CPW, seserahan, akad).
- **Mata uang:** Rupiah, tanpa desimal.
- **Tanggal:** format `28 Nov 2026`, zona waktu WIB default.
- **Performa:** halaman utama siap < 2 detik di 4G.
- **Aksesibilitas:** kontras cukup, bisa navigasi keyboard, tombol minimal 44px di mobile.
- **Desain:** ikuti design token di `src/app/globals.css` (warna pastel blush/butter/sage/lilac + ink, font Instrument Serif & Geist).
- **Privasi:** data tidak dibagikan ke pihak lain.

---

## 10. Rencana Rilis

| Fase | Isi                                                                 |
| ---- | ------------------------------------------------------------------- |
| **0 — Fondasi** | Design system (komponen dasar), layout app (bottom nav + sidebar), auth, onboarding, model data |
| **1 — MVP (P0)** | Landing · Dashboard · Checklist · Budget · Pengaturan     |
| **2 — P1**       | Vendor Hub · Guest List · Administrasi · undang pasangan  |
| **3 — P2**       | Pre-Wedding · Seserahan · Self-care · Hari H · export     |

---

## 11. Pembagian Tugas

| Modul                  | PIC     | Branch                 | Status      |
| ---------------------- | ------- | ---------------------- | ----------- |
| Fondasi (design system, layout, auth) | _______ | `fitur/fondasi` | Belum mulai |
| Landing Page           | Eing    | `fitur/landing-page`   | Review      |
| M1 Dashboard           | _______ | `fitur/dashboard`      | Belum mulai |
| M2 Checklist           | _______ | `fitur/checklist`      | Belum mulai |
| M3 Budget              | _______ | `fitur/budget`         | Belum mulai |
| M4 Vendor Hub          | _______ | `fitur/vendor`         | Belum mulai |
| M5 Guest List          | _______ | `fitur/tamu`           | Belum mulai |
| M6 Administrasi        | _______ | `fitur/sasa-administrator` | Belum mulai |
| M7 Pre-Wedding         | _______ | `fitur/pre-wedding`    | Belum mulai |
| M8 Seserahan           | _______ | `fitur/seserahan`      | Belum mulai |
| M9 Self-care           | _______ | `fitur/self-care`      | Belum mulai |
| M10 Hari H             | _______ | `fitur/hari-h`         | Belum mulai |
| Pengaturan             | _______ | `fitur/pengaturan`     | Belum mulai |

---

## 12. Keputusan yang Masih Terbuka

- [ ] **Backend & login:** Supabase (auth + database, gratis untuk mulai) vs localStorage dulu tanpa login? _Rekomendasi: Supabase, karena fitur pasangan butuh data di server._
- [ ] **Agama / adat:** dokumen Administrasi saat ini untuk KUA (akad). Perlu versi pemberkatan / catatan sipil?
- [ ] **Data default:** semua 120 checklist & 70 barang Hari H dari sheet dipakai apa adanya, atau dirapikan dulu?
- [ ] **PIC bisa login?** (sekarang: hanya nama)
- [ ] **Nama produk** & logo.
- [ ] **Export** ke Excel/PDF masuk fase berapa?
