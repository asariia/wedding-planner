# M6 · Administrasi Nikah — Spec Modul

> **Status:** draft untuk review · **Prioritas:** P1 · **Route:** `/app/administrasi`
> **Induk:** [`docs/SPEC.md`](../SPEC.md) §6 M6 · **Referensi:** sheet "Administrasi" (23 item + 2 langkah pendaftaran)

---

## 1. Tujuan

Mengubah sheet Administrasi menjadi **checklist dokumen nikah yang dikerjakan berdua** (calon pengantin wanita dan pria) dengan status yang jelas, supaya pasangan tahu persis: _dokumen apa yang sudah beres, apa yang sedang diurus, dan apa yang belum disentuh_ — sebelum mendaftar ke KUA.

**Prinsip: satu dokumen, satu status bersama.** Dokumen diurus sebagai tim, jadi tidak ada kolom atau status terpisah untuk CPP dan CPW. Siapa yang mengurus dicatat lewat kolom **PIC** (mis. "Aku", "Pasangan", "Ibu"). Dokumen yang memang khusus satu pihak (mis. vaksin TT untuk CPW) cukup ditulis di nama dokumennya.

**Yang berubah dari sheet**

| Di sheet                                                  | Di web app                                                                 |
| --------------------------------------------------------- | -------------------------------------------------------------------------- |
| Checkbox hanya centang / tidak, dua kolom (CPP & CPW)     | **Satu status bersama:** Belum Mulai · Sedang Berproses · Selesai          |
| 23 item dalam satu daftar panjang                         | **Dikelompokkan** per tahap pengurusan (RT/RW → Kelurahan → KUA)           |
| Item kondisional (N5, akta cerai, izin atasan) tetap tampil dan bikin progress "kurang" | Bisa ditandai **Tidak berlaku** dan **tidak dihitung** di progress |
| Keterangan "N1, N2… diurus di Kelurahan" ada di footer    | Muncul sebagai **badge "Diurus di"** langsung di tiap item                 |
| Tidak ada tenggat, PIC, atau catatan                      | Ada tenggat, PIC, catatan                                                  |
| Baris "Lain-lain" tetap                                   | **Dokumen tambahan** buatan sendiri                                        |
| "Daftar ke KUA" cuma dropdown                             | **Milestone** dengan tanggal, plus indikator **"Siap daftar KUA"**         |

---

## 2. Struktur Halaman

### 2.1 Header ringkasan (selalu terlihat)
- Judul **Administrasi** + progress ring besar: `selesai / berlaku` (mis. `14 / 21`) dan teks _"14 dari 21 dokumen selesai"_.
- Satu progress bar.
- Chip hitungan: `✓ Selesai 14` · `◐ Berproses 3` · `○ Belum 4` · `— Tidak berlaku 2`.
- **Kartu "Siap daftar KUA":** berubah dari _"Belum siap — 7 dokumen lagi"_ menjadi _"Siap daftar! 🎉"_ saat semua dokumen wajib Selesai. Ini ujung dari seluruh modul.
- **Kartu "Langkah berikutnya":** 1–2 dokumen paling mendesak (terlambat dulu, lalu yang sedang berproses, lalu yang belum).

### 2.2 Toolbar
- **Filter status:** Semua · Belum · Berproses · Selesai.
- **Cari** nama dokumen, kode formulir (mis. "N1"), atau tempat pengurusan.
- Tombol **+ Tambah dokumen**.

### 2.3 Daftar dokumen (dikelompokkan, bisa collapse)
Tiap grup punya header: nama grup · mini progress · tombol **"Tandai semua selesai"**.

| # | Grup                         | Item (dari sheet)                                                                                                                                                                                       |
| - | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 | **Tingkat RT/RW**            | Surat pengantar dari RT/RW                                                                                                                                                                              |
| 2 | **Fotokopi dokumen**         | KTP (CPP & CPW) · KK (CPP & CPW) · Akta Kelahiran (CPP & CPW) · Ijazah terakhir (CPP & CPW) · KTP orang tua · Buku Nikah orang tua · KTP 2 orang saksi nikah                                             |
| 3 | **Surat Kelurahan / Desa**   | Pengantar nikah (**N1**) · Permohonan kehendak nikah (**N2**) · Permohonan pencatatan isbat (**N3**) · Persetujuan kedua calon pengantin (**N4**) · Izin orang tua (**N5**)\* · Akta Cerai\* · Akta Kematian (**N6**)\* · Rekomendasi Nikah (**N10**)\* |
| 4 | **Perlengkapan**             | Foto latar biru (2×3 = 4 lembar, 4×6 = 1 lembar) · Meterai 10.000                                                                                                                                       |
| 5 | **Kesehatan**                | Surat Keterangan Sehat · Keterangan sudah vaksin TT (CPW) · Sertifikat **ELSIMIL** (SIGA mobile)                                                                                                        |
| 6 | **Pendaftaran & Lainnya**    | Daftar Online (simkah4.kemenag.go.id) · Surat Izin Atasan\* (calon TNI/POLRI) · dokumen tambahan                                                                                                        |
| ★ | **Daftar ke KUA & Bimbingan** | Daftar ke KUA · Bimbingan pranikah _(lihat §4)_                                                                                                                                                         |

`*` = **kondisional** (lihat §3.3). Isi item tidak diubah dari sheet, hanya diurutkan sesuai alur pengurusan. Tulisan "(CPP & CPW)" pada nama dokumen tetap dipertahankan karena itu menjelaskan _isi_ dokumen (KTP kedua calon), bukan kolom status.

### 2.4 Footer
Teks keterangan dari sheet, dibuat interaktif: **"N1, N2, N3, N4, N6, N10 diurus di Kantor Kelurahan"** + tombol **Buka SIMKAH ↗** (`https://simkah4.kemenag.go.id/`).

---

## 3. Perilaku Item

### 3.1 Status

| Status              | Ikon | Arti                                          | Hitung di progress |
| ------------------- | ---- | --------------------------------------------- | ------------------ |
| **Belum Mulai**     | ○    | Belum diurus                                  | 0                  |
| **Sedang Berproses**| ◐    | Sudah dimulai (mis. sudah ke RT, menunggu TTD)| 0 _(keputusan: tidak dihitung)_ |
| **Selesai**         | ✓    | Dokumen sudah di tangan / sudah diserahkan    | 1                  |
| **Tidak berlaku**   | —    | Kondisional yang tidak relevan                | dikeluarkan dari total |

**Interaksi tiga-status yang tetap terasa seperti centang:**
- **Tap sekali** pada kotak → langsung **Selesai** (alur tercepat).
- **Tap lagi** → kembali **Belum Mulai**.
- **Panah kecil di sebelahnya** → menu 4 pilihan (Belum / Berproses / Selesai / Tidak berlaku).
- Status selalu ditampilkan dengan **ikon + teks**, bukan warna saja (aksesibilitas).

### 3.2 Satu status bersama
Karena dikerjakan berdua, status disimpan **satu per dokumen**. Siapa pun dari pasangan yang mengubahnya, perubahan terlihat oleh keduanya (setelah ada backend; sementara disimpan di browser).

### 3.3 Item kondisional & profil administrasi
Item bertanda `*` punya syarat. Agar tidak ada yang lupa **dan** tidak ada yang "dipaksa" mengisi, ada **kartu "Profil Administrasi"** (4 toggle, bisa diubah kapan saja):

| Pertanyaan                               | Mengatur item                         |
| ---------------------------------------- | ------------------------------------- |
| Ada calon pengantin berusia < 21 tahun?  | Izin orang tua **(N5)**               |
| Ada yang berstatus duda / janda?         | Akta Cerai · Akta Kematian **(N6)**   |
| Mendaftar di KUA yang tidak sesuai alamat?| Rekomendasi Nikah **(N10)**          |
| Ada calon yang TNI / POLRI?              | Surat Izin Atasan                     |

Jawaban "Tidak" → item otomatis **Tidak berlaku** (tampil redup, statusnya terkunci). Jawaban "Ya" → item aktif dan wajib, dengan status terakhir yang tersimpan.

### 3.4 Dokumen tambahan
Pengganti baris "Lain-lain". Pengguna bisa **menambah** dokumen sendiri (nama, kelompok, "Diurus di"), **mengubah namanya**, dan **menghapusnya**. Dokumen bawaan tidak bisa dihapus, hanya ditandai Tidak berlaku. Dokumen tambahan berlabel "Tambahan".

### 3.5 Panel detail (bottom sheet di mobile, panel samping di desktop)
Dibuka dengan mengetuk nama dokumen.

| Field            | Tipe                                                                 |
| ---------------- | -------------------------------------------------------------------- |
| Nama dokumen     | teks (hanya bisa diedit untuk dokumen tambahan)                      |
| Status           | 4 pilihan                                                             |
| **Diurus di**    | badge: RT/RW · Kelurahan · Kecamatan · KUA · Online · Mandiri        |
| Kode formulir    | `N1`–`N10` (opsional, hanya bawaan)                                   |
| Tenggat          | tanggal → ditampilkan "5 hari lagi" / "Hari ini" / "Terlambat 3 hari"|
| PIC              | teks bebas dengan saran **Aku · Pasangan · Berdua** (lihat §11)      |
| Catatan          | teks (mis. "KTP bapak masih dibawa Ibu")                              |
| Lampiran         | foto/scan dokumen — **P2** (butuh storage)                            |

> **Tenggat:** idealnya dihitung "H-" dari tanggal nikah. Selama tanggal nikah belum tersedia (butuh onboarding), tenggat dihitung terhadap hari ini.

---

## 4. Langkah KUA & Bimbingan Pranikah

Dua baris terakhir di sheet (dropdown "Not yet") dijadikan **milestone**, tampil beda dari dokumen biasa (kartu lebar, bukan baris tabel):

| Milestone              | Status                                | Field tambahan                                         |
| ---------------------- | ------------------------------------- | ------------------------------------------------------ |
| **Daftar ke KUA**      | Belum · Berproses · Selesai           | Tanggal daftar                                          |
| **Bimbingan pranikah** | Belum · Berproses · Selesai           | Tanggal sesi                                            |

- Milestone **Daftar ke KUA** terkunci secara lunak: jika dokumen wajib belum beres, tampil konfirmasi _"Masih ada 7 dokumen belum selesai. Tetap tandai?"_ (tidak diblokir, hanya diingatkan).
- Petunjuk di kartu: **mendaftar umumnya paling lambat 10 hari kerja sebelum akad** (aturan umum KUA — **cek ke KUA setempat**, bisa berbeda).

---

## 5. Responsif

| Mobile (< 768px)                                                                                             | Desktop (≥ 1024px)                                                             |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| **Card** per dokumen: nama, badge "Diurus di", satu tombol status (tap = ubah)                               | **Tabel** meniru sheet asli: kolom Dokumen · Diurus di · Status                |
| Grup = accordion dengan header progress                                                                       | Grup = section dengan header baris berwarna                                    |
| Detail dokumen = **bottom sheet** full-height                                                                 | Detail dokumen = **panel samping**                                             |
| Ringkasan atas: ring + bar ditumpuk, chip hitungan membungkus                                                | Ringkasan atas dua kolom                                                       |
| Tombol sentuh ≥ 44px; tombol status bisa di-tap tanpa membuka detail                                         | Navigasi keyboard penuh (Tab / Space / Enter / Esc)                            |

Wajib dites di lebar **360px** dan **1440px**.

---

## 6. Sentuhan "Masterpiece"

1. **"Langkah berikutnya"** — satu kartu di atas yang menunjuk 1–2 dokumen paling mendesak. Pasangan tidak perlu menelusuri 23 baris.
2. **Satu klik untuk grup** — _"Tandai semua selesai"_ per grup (mis. semua fotokopi sudah dijilid).
3. **Perayaan halus saat 100%** — kartu "Siap daftar KUA" berubah dengan animasi singkat (hormati `prefers-reduced-motion`).
4. **PIC cepat** — saran "Aku / Pasangan / Berdua" supaya pembagian tugas berdua tercatat tanpa mengetik panjang.
5. **Aktivitas bersama** — _"Dimas menandai KK selesai · 2 jam lalu"_ (butuh backend; **P2**).
6. **Tautan keluar yang berguna** — tombol langsung ke SIMKAH.
7. **Empty state** hangat untuk filter tanpa hasil, mis. _"Tidak ada dokumen di filter ini. Semua sudah selesai 🎉"_.
8. **Ingatkan sebelum terlambat** — dokumen yang lewat tenggat tampil dengan label "Terlambat 3 hari" dan naik ke "Langkah berikutnya"; nanti juga muncul di "to-do minggu ini" di Dashboard.

---

## 7. Keterhubungan Modul

```
Tanggal nikah ──▶ H- tenggat tiap item (setelah onboarding ada)
PIC ──▶ kolom PIC (nanti: pilihan dari daftar PIC di Pengaturan)
Administrasi ──▶ Dashboard : progress ring + "Siap daftar KUA" + item terlambat
Administrasi ──▶ Budget    : (opsional P2) biaya administrasi (meterai, fotokopi, vaksin) → kategori "Administrasi & Legal"
Administrasi ──▶ Checklist : item Checklist kategori "Legal & Administrasi" menautkan ke modul ini (tidak diinput dua kali)
```

---

## 8. Model Data

Selaras dengan `AdminDocument` di SPEC §8:

```ts
type Status = "belum" | "proses" | "selesai" | "na";   // na = tidak berlaku

type AdminDocument = {
  id: string;
  weddingId: string;
  group: "rt-rw" | "fotokopi" | "kelurahan" | "perlengkapan" | "kesehatan" | "pendaftaran";
  title: string;                       // "Fotokopi KTP (CPP & CPW)"
  formCode?: "N1" | "N2" | "N3" | "N4" | "N5" | "N6" | "N10";
  handledAt: "RT/RW" | "Kelurahan" | "Kecamatan" | "KUA" | "Online" | "Mandiri";
  conditionKey?: "under21" | "divorcedOrWidowed" | "outOfDomicile" | "military"; // terhubung ke Profil Administrasi
  status: Status;                      // SATU status bersama
  deadline?: string;                   // ISO date
  pic?: string;                        // nama bebas; nanti picId
  note?: string;
  isCustom: boolean;
  sortOrder: number;
};

type AdminProfile = {                  // 1 baris per Wedding
  under21: boolean;
  divorcedOrWidowed: boolean;
  outOfDomicile: boolean;
  military: boolean;
};

type AdminMilestone = {                // "Daftar ke KUA" & "Bimbingan pranikah"
  key: "daftar-kua" | "bimbingan";
  status: "belum" | "proses" | "selesai";
  date?: string;
};
```

**Rumus progress** (satu sumber kebenaran, dipakai Dashboard juga):
```
dokumen berlaku = semua dokumen dengan status efektif ≠ "na"
                  (status efektif = "na" bila conditionKey ada dan toggle profilnya mati)
progress        = jumlah dokumen "selesai" / jumlah dokumen berlaku
siapDaftarKua   = semua dokumen berlaku berstatus "selesai"
```

---

## 9. Data Default (seed saat onboarding)

23 item dari sheet dimasukkan apa adanya (nama tidak diubah), dengan pemetaan:

| Item                                          | group        | handledAt  | formCode | kondisi            |
| --------------------------------------------- | ------------ | ---------- | -------- | ------------------ |
| Surat pengantar dari RT/RW                    | rt-rw        | RT/RW      | —        | —                  |
| Fotokopi KTP / KK / Akta Kelahiran / Ijazah (CPP & CPW) | fotokopi | Mandiri | —   | —                  |
| Fotokopi KTP / Buku Nikah (Orang tua)         | fotokopi     | Mandiri    | —        | —                  |
| Fotokopi KTP 2 orang saksi nikah              | fotokopi     | Mandiri    | —        | —                  |
| Surat pengantar nikah Kepala Desa/Lurah       | kelurahan    | Kelurahan  | N1       | —                  |
| Surat permohonan kehendak nikah               | kelurahan    | Kelurahan  | N2       | —                  |
| Surat permohonan pencatatan isbat             | kelurahan    | Kelurahan  | N3       | —                  |
| Surat persetujuan kedua calon pengantin       | kelurahan    | Kelurahan  | N4       | —                  |
| Surat izin orang tua                          | kelurahan    | Kelurahan  | N5       | `under21`          |
| Surat Akta Cerai                              | kelurahan    | Mandiri    | —        | `divorcedOrWidowed`|
| Surat Akta Kematian                           | kelurahan    | Kelurahan  | N6       | `divorcedOrWidowed`|
| Surat Rekomendasi Nikah                       | kelurahan    | Kecamatan  | N10      | `outOfDomicile`    |
| Foto latar biru                               | perlengkapan | Mandiri    | —        | —                  |
| Meterai 10.000                                | perlengkapan | Mandiri    | —        | —                  |
| Surat Keterangan Sehat                        | kesehatan    | Mandiri    | —        | —                  |
| Keterangan sudah vaksin TT (CPW)              | kesehatan    | Mandiri    | —        | —                  |
| Sertifikat ELSIMIL (SIGA mobile)              | kesehatan    | Online     | —        | —                  |
| Daftar Online (simkah4.kemenag.go.id)         | pendaftaran  | Online     | —        | —                  |
| Surat Izin Atasan (TNI/POLRI)                 | pendaftaran  | Mandiri    | —        | `military`         |

> Kolom `handledAt` adalah pemetaan dari sheet dan keterangan di footer-nya; pengguna bisa memakai dokumen tambahan jika ada yang kurang.

---

## 10. Kriteria Selesai (Acceptance)

- [x] Halaman `/app/administrasi` memuat 23 item default + 2 milestone, terkelompok sesuai §2.3. Branch: `fitur/sasa-administrator`.
- [x] Tap kotak mengubah status ke **Selesai**; menu memberi pilihan **Belum / Berproses / Selesai / Tidak berlaku**.
- [x] Setiap dokumen hanya punya **satu status bersama**; tidak ada kolom CPP/CPW.
- [x] Profil Administrasi (4 toggle) mengaktifkan/menonaktifkan item kondisional dan progress ikut berubah.
- [x] Progress ring, bar, dan chip hitungan konsisten dengan rumus §8.
- [x] Kartu **"Siap daftar KUA"** berubah saat semua dokumen berlaku Selesai.
- [x] Filter status dan pencarian bekerja bersamaan.
- [x] Dokumen tambahan bisa ditambah, diubah, dihapus; dokumen bawaan tidak bisa dihapus.
- [x] Panel detail berisi status, tenggat, PIC, catatan.
- [x] Data tersimpan di browser dan tetap ada setelah refresh; data lama berformat per-pihak dimigrasi otomatis.
- [ ] Layout card di 360px dan tabel di 1440px dicek di browser, tanpa scroll horizontal di mobile.
- [ ] Navigasi keyboard penuh; status tidak hanya dibedakan oleh warna; tombol ≥ 44px di mobile (sudah dibuat, belum diuji di browser).
- [ ] Mengikuti design token `globals.css` dari design system (sementara memakai token lokal `administrasi.css`).

---

## 11. Keputusan

| Topik                         | Keputusan                                                                                          |
| ----------------------------- | -------------------------------------------------------------------------------------------------- |
| Status per pihak              | **Dihapus.** Dokumen dikerjakan berdua, jadi satu status bersama per dokumen. Tidak ada kolom/filter CPP dan CPW. |
| "Berproses" di progress       | Dihitung 0. Hanya "Selesai" yang menambah progress.                                                |
| Cakupan dokumen               | Versi KUA (akad) saja untuk rilis ini. Versi pemberkatan / catatan sipil ditunda.                  |
| Lampiran foto/scan            | P2, menunggu keputusan backend & storage di SPEC §12.                                              |
| Tenggat default KUA           | 10 hari kerja sebelum akad (petunjuk di kartu milestone). Teks UI menyarankan cek ke KUA setempat. |
| PIC                           | Hanya nama, sesuai SPEC §2. Tidak ada pengingat ke PIC. Sebelum modul Pengaturan (daftar PIC) ada, kolom PIC berupa teks bebas dengan saran Aku / Pasangan / Berdua; nanti diganti pilihan dari daftar PIC. |
| Nama branch                   | `fitur/sasa-administrator` dipakai untuk M6 Administrasi (sama dengan `fitur/administrasi` di SPEC §11). |
