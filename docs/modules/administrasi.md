# M6 · Administrasi Nikah — Spec Modul

> **Status:** draft untuk review · **Prioritas:** P1 · **Route:** `/app/administrasi`
> **Induk:** [`docs/SPEC.md`](../SPEC.md) §6 M6 · **Referensi:** sheet "Administrasi" (23 item + 2 langkah pendaftaran)

---

## 1. Tujuan

Mengubah sheet Administrasi menjadi **checklist dokumen nikah yang bisa dilacak per calon pengantin (CPP & CPW)** dengan status yang jelas, supaya pasangan tahu persis: _dokumen apa yang sudah beres, apa yang sedang diurus, dan apa yang belum disentuh_ — sebelum mendaftar ke KUA.

**Yang berubah dari sheet**

| Di sheet                                                  | Di web app                                                                 |
| --------------------------------------------------------- | -------------------------------------------------------------------------- |
| Checkbox hanya centang / tidak                            | **3 status:** Belum Mulai · Sedang Berproses · Selesai                     |
| 23 item dalam satu daftar panjang                         | **Dikelompokkan** per tahap pengurusan (RT/RW → Kelurahan → KUA)           |
| Item kondisional (N5, akta cerai, izin atasan) tetap tampil dan bikin progress "kurang" | Bisa ditandai **Tidak berlaku** dan **tidak dihitung** di progress |
| Keterangan "N1, N2… diurus di Kelurahan" ada di footer    | Muncul sebagai **badge "Diurus di"** langsung di tiap item                 |
| Tidak ada tenggat, PIC, atau catatan                      | Ada tenggat (H- otomatis), PIC, catatan                                    |
| "Daftar ke KUA" cuma dropdown                             | **Milestone** dengan tanggal, plus indikator **"Siap daftar KUA"**         |

---

## 2. Struktur Halaman

### 2.1 Header ringkasan (selalu terlihat)
- Judul **Administrasi** + progress ring besar: `selesai / berlaku` (mis. `14 / 21`).
- Dua progress bar kecil: **CPP** dan **CPW** (nama asli pasangan, bukan cuma singkatan).
- Chip hitungan: `✓ Selesai 14` · `◐ Berproses 3` · `○ Belum 4` · `— Tidak berlaku 2`.
- **Kartu "Siap daftar KUA":** berubah dari _"Belum siap — 7 dokumen lagi"_ menjadi _"Siap daftar! 🎉"_ saat semua item wajib Selesai. Ini ujung dari seluruh modul.

### 2.2 Toolbar
- **Filter status:** Semua · Belum · Berproses · Selesai.
- **Filter pihak:** Semua · Punya saya · Punya pasangan. _"Punya saya"_ mengikuti role bride/groom saat onboarding (bride → kolom CPW).
- **Cari** nama dokumen.
- Tombol **+ Tambah dokumen** (item custom, mengganti baris "Lain-lain").

### 2.3 Daftar dokumen (dikelompokkan, bisa collapse)
Tiap grup punya header: nama grup · mini progress · tombol **"Tandai semua selesai"**.

| # | Grup                         | Item (dari sheet)                                                                                                                                                                                       |
| - | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 | **Tingkat RT/RW**            | Surat pengantar dari RT/RW                                                                                                                                                                              |
| 2 | **Fotokopi dokumen**         | KTP (CPP & CPW) · KK (CPP & CPW) · Akta Kelahiran (CPP & CPW) · Ijazah terakhir (CPP & CPW) · KTP orang tua · Buku Nikah orang tua · KTP 2 orang saksi nikah                                             |
| 3 | **Surat Kelurahan / Desa**   | Pengantar nikah (**N1**) · Permohonan kehendak nikah (**N2**) · Permohonan pencatatan isbat (**N3**) · Persetujuan kedua calon pengantin (**N4**) · Izin orang tua (**N5**)\* · Akta Cerai\* · Akta Kematian (**N6**)\* · Rekomendasi Nikah (**N10**)\* |
| 4 | **Perlengkapan**             | Foto latar biru (2×3 = 4 lembar, 4×6 = 1 lembar) · Meterai 10.000                                                                                                                                       |
| 5 | **Kesehatan**                | Surat Keterangan Sehat · Keterangan sudah vaksin TT (khusus CPW) · Sertifikat **ELSIMIL** (SIGA mobile)                                                                                                 |
| 6 | **Pendaftaran & Lainnya**    | Daftar Online (simkah4.kemenag.go.id) · Surat Izin Atasan\* (calon TNI/POLRI) · item custom                                                                                                             |
| ★ | **Daftar ke KUA & Bimbingan** | Daftar ke KUA · Bimbingan pranikah _(lihat §4)_                                                                                                                                                         |

`*` = **kondisional** (lihat §3.3). Pengelompokan di atas adalah usulan; isi item tidak diubah dari sheet, hanya diurutkan sesuai alur pengurusan.

### 2.4 Footer
Teks keterangan dari sheet, dibuat interaktif: **"N1, N2, N3, N4, N6, N10 diurus di Kantor Kelurahan"** + tombol **Buka SIMKAH ↗** (`https://simkah4.kemenag.go.id/`).

---

## 3. Perilaku Item

### 3.1 Status (inti permintaan)

| Status              | Ikon | Arti                                          | Hitung di progress |
| ------------------- | ---- | --------------------------------------------- | ------------------ |
| **Belum Mulai**     | ○    | Belum diurus                                  | 0                  |
| **Sedang Berproses**| ◐    | Sudah dimulai (mis. sudah ke RT, menunggu TTD)| 0 _(keputusan: tidak dihitung)_ |
| **Selesai**         | ✓    | Dokumen sudah di tangan / sudah diserahkan    | 1                  |
| **Tidak berlaku**   | —    | Kondisional yang tidak relevan                | dikeluarkan dari total |

**Interaksi tiga-status yang tetap terasa seperti centang:**
- **Tap sekali** pada kotak → langsung **Selesai** (alur tercepat, sama seperti checkbox di sheet).
- **Tap lagi** → kembali **Belum Mulai**.
- **Tahan lama / klik panah kecil** → menu 3 pilihan (Belum / Berproses / Selesai) + Tidak berlaku.
- Status selalu ditampilkan dengan **ikon + teks**, bukan warna saja (aksesibilitas).

### 3.2 Status per pihak, status turunan per item
Tiap item punya **status terpisah untuk CPP dan CPW** (seperti 2 kolom di sheet).
Status gabungan item (untuk filter & ringkasan):
- Dua-duanya Selesai → **Selesai**
- Ada yang Berproses, atau baru satu pihak Selesai → **Sedang Berproses**
- Dua-duanya Belum → **Belum Mulai**

### 3.3 Item kondisional & profil administrasi
Item bertanda `*` punya syarat. Agar tidak ada yang lupa **dan** tidak ada yang "dipaksa" mengisi, tambahkan **kartu "Profil Administrasi"** (4 toggle, diisi saat pertama membuka modul, bisa diubah kapan saja):

| Pertanyaan                               | Mengatur item                         |
| ---------------------------------------- | ------------------------------------- |
| Ada calon pengantin berusia < 21 tahun?  | Izin orang tua **(N5)**               |
| Ada yang berstatus duda / janda?         | Akta Cerai · Akta Kematian **(N6)**   |
| Mendaftar di KUA yang tidak sesuai alamat?| Rekomendasi Nikah **(N10)**          |
| Ada calon yang TNI / POLRI?              | Surat Izin Atasan                     |

Jawaban "Tidak" → item otomatis **Tidak berlaku** (tampil redup, bisa dibuka lagi). Jawaban "Ya" → item aktif dan wajib. Pengguna tetap bisa mengubah manual per item.

### 3.4 Item satu pihak
**Semua item dihitung per pasangan** (satu centang untuk CPP, satu untuk CPW), termasuk saksi, N4, meterai, dan daftar online. Satu-satunya pengecualian: **vaksin TT hanya CPW**. Item punya properti `appliesTo`: `both` · `cpp` · `cpw`. Sel yang tidak berlaku ditampilkan sebagai "—", bukan checkbox kosong.

### 3.5 Detail item (panel / bottom sheet saat dibuka)
| Field            | Tipe                                                                 |
| ---------------- | -------------------------------------------------------------------- |
| Nama dokumen     | teks (bisa diedit hanya untuk item custom)                           |
| Status CPP / CPW | 3 status                                                              |
| **Diurus di**    | badge: RT/RW · Kelurahan · Kecamatan · KUA · Online · Mandiri        |
| Kode formulir    | `N1`–`N10` (opsional)                                                 |
| Tenggat          | tanggal → **H- dihitung otomatis** dari tanggal nikah                 |
| PIC              | pilih dari daftar PIC (mis. orang tua yang mengurus)                  |
| Tanggal selesai  | otomatis terisi saat status → Selesai                                 |
| Catatan          | teks (mis. "KTP bapak masih dibawa Ibu")                              |
| Lampiran         | foto/scan dokumen — **P2** (butuh storage)                            |

---

## 4. Langkah KUA & Bimbingan Pranikah

Dua baris terakhir di sheet (dropdown "Not yet") dijadikan **milestone**, tampil beda dari dokumen biasa (kartu lebar, bukan baris tabel):

| Milestone              | Status                                | Field tambahan                                         |
| ---------------------- | ------------------------------------- | ------------------------------------------------------ |
| **Daftar ke KUA**      | Belum · Berproses · Selesai           | Tanggal daftar · Nama KUA · Catatan nomor pendaftaran  |
| **Bimbingan pranikah** | Belum · Berproses · Selesai           | Tanggal sesi · Tempat/penyelenggara · Sertifikat (P2)  |

- Milestone **Daftar ke KUA** terkunci secara lunak: jika dokumen wajib belum beres, tampil peringatan _"Masih ada 7 dokumen belum selesai. Tetap tandai?"_ (tidak diblokir, hanya diingatkan).
- Tenggat default yang disarankan: **mendaftar paling lambat 10 hari kerja sebelum akad** (aturan umum KUA — **verifikasi dengan KUA setempat**, bisa berbeda). Dapat diedit.

---

## 5. Responsif

| Mobile (< 768px)                                                                                             | Desktop (≥ 1024px)                                                             |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| **Card** per dokumen: nama, badge "Diurus di", dua chip status **CPP · CPW** (tap = ubah)                    | **Tabel** meniru sheet asli: kolom Dokumen · Diurus di · CPP · CPW · Tenggat · PIC |
| Grup = accordion, header sticky berisi progress                                                              | Grup = section dengan header baris berwarna                                    |
| Detail item = **bottom sheet** full-height                                                                   | Detail item = **panel samping**                                                |
| Ringkasan atas: ring + dua bar ditumpuk, chip hitungan scroll horizontal                                     | Ringkasan atas satu baris 4 kolom                                              |
| Tombol sentuh ≥ 44px; chip status bisa di-tap tanpa membuka card                                             | Hover menampilkan tooltip status; navigasi keyboard penuh (Tab / Space / Enter)|

Wajib dites di lebar **360px** dan **1440px**.

---

## 6. Sentuhan "Masterpiece"

Hal-hal kecil yang membuat modul ini terasa dirancang, bukan sekadar daftar:

1. **"Langkah berikutnya"** — satu kartu di atas yang menunjuk 1–2 dokumen paling mendesak (tenggat terdekat / sudah Berproses paling lama). Pasangan tidak perlu menelusuri 23 baris.
2. **Satu klik untuk grup** — _"Tandai semua selesai"_ per grup (mis. semua fotokopi sudah dijilid).
3. **Perayaan halus saat 100%** — kartu "Siap daftar KUA" berubah dengan animasi singkat (hormati `prefers-reduced-motion`).
4. **Kolom "saya" menonjol** — kolom milik user yang sedang login diberi aksen, kolom pasangan lebih redup, sehingga tidak salah centang.
5. **Aktivitas bersama** — _"Dimas menandai KK selesai · 2 jam lalu"_ (data sudah terbagi ke pasangan lewat Wedding). Cukup 1 baris di bawah tiap item atau di header.
6. **Peta pengurusan** — di bagian atas daftar, strip 3 langkah: `RT/RW → Kelurahan → KUA`, masing-masing dengan progress. Menjelaskan _urutan_ pengurusan, yang tidak ada di sheet.
7. **Tautan keluar yang berguna** — tombol langsung ke SIMKAH; di item Elsimil, tautan ke SIGA.
8. **Empty state** hangat untuk filter tanpa hasil, mis. _"Semua dokumen CPP sudah selesai 🎉"_.
9. **Ingatkan sebelum terlambat** — item yang lewat tenggat tampil dengan label "Terlambat 3 hari"; muncul juga di "to-do minggu ini" di Dashboard.

---

## 7. Keterhubungan Modul

```
Tanggal nikah ──▶ H- tenggat tiap item
PIC ──▶ kolom PIC
Administrasi ──▶ Dashboard : progress ring + "Siap daftar KUA" + item terlambat
Administrasi ──▶ Budget    : (opsional P2) biaya administrasi (meterai, fotokopi, vaksin) → kategori "Administrasi & Legal"
Administrasi ──▶ Checklist : item Checklist kategori "Legal & Administrasi" menautkan ke modul ini (tidak diinput dua kali)
```

---

## 8. Model Data

Selaras dengan `AdminDocument` di SPEC §8, diperluas:

```ts
type AdminStatus = "belum" | "proses" | "selesai" | "na";   // na = tidak berlaku

type AdminDocument = {
  id: string;
  weddingId: string;
  group: "rt-rw" | "fotokopi" | "kelurahan" | "perlengkapan"
       | "kesehatan" | "pendaftaran" | "kua";
  title: string;                       // "Fotokopi KTP (CPP & CPW)"
  formCode?: "N1" | "N2" | "N3" | "N4" | "N5" | "N6" | "N10";
  handledAt?: "rt-rw" | "kelurahan" | "kecamatan" | "kua" | "online" | "mandiri";
  appliesTo: "both" | "cpp" | "cpw";
  conditionKey?: "under21" | "divorcedOrWidowed" | "outOfDomicile" | "military"; // terhubung ke Profil Administrasi
  cppStatus: AdminStatus;
  cpwStatus: AdminStatus;
  deadline?: string;                   // ISO date; H- dihitung di UI
  picId?: string;
  completedAt?: { cpp?: string; cpw?: string };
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
  status: Exclude<AdminStatus, "na">;
  date?: string;
  place?: string;
  note?: string;
};
```

**Rumus progress** (satu sumber kebenaran, dipakai Dashboard juga):
```
sel berlaku  = semua (item × pihak) yang appliesTo-nya mencakup pihak tsb dan status ≠ "na"
progress     = jumlah sel "selesai" / jumlah sel berlaku
siapDaftarKua = semua sel berlaku berstatus "selesai"
```

---

## 9. Data Default (seed saat onboarding)

23 item dari sheet dimasukkan apa adanya (nama tidak diubah), dengan pemetaan:

| Item                                          | group        | appliesTo | handledAt  | formCode | kondisi            |
| --------------------------------------------- | ------------ | --------- | ---------- | -------- | ------------------ |
| Surat pengantar dari RT/RW                    | rt-rw        | both      | rt-rw      | —        | —                  |
| Fotokopi KTP / KK / Akta Kelahiran / Ijazah   | fotokopi     | both      | mandiri    | —        | —                  |
| Fotokopi KTP / Buku Nikah orang tua           | fotokopi     | both      | mandiri    | —        | —                  |
| Fotokopi KTP 2 orang saksi nikah              | fotokopi     | both      | mandiri    | —        | —                  |
| Surat pengantar nikah Kepala Desa/Lurah       | kelurahan    | both      | kelurahan  | N1       | —                  |
| Surat permohonan kehendak nikah               | kelurahan    | both      | kelurahan  | N2       | —                  |
| Surat permohonan pencatatan isbat             | kelurahan    | both      | kelurahan  | N3       | —                  |
| Surat persetujuan kedua calon pengantin       | kelurahan    | both      | kelurahan  | N4       | —                  |
| Surat izin orang tua                          | kelurahan    | both      | kelurahan  | N5       | `under21`          |
| Surat Akta Cerai                              | kelurahan    | both      | mandiri    | —        | `divorcedOrWidowed`|
| Surat Akta Kematian                           | kelurahan    | both      | kelurahan  | N6       | `divorcedOrWidowed`|
| Surat Rekomendasi Nikah                       | kelurahan    | both      | kecamatan  | N10      | `outOfDomicile`    |
| Foto latar biru                               | perlengkapan | both      | mandiri    | —        | —                  |
| Meterai 10.000                                | perlengkapan | both      | mandiri    | —        | —                  |
| Surat Keterangan Sehat                        | kesehatan    | both      | mandiri    | —        | —                  |
| Keterangan sudah vaksin TT                    | kesehatan    | cpw       | mandiri    | —        | —                  |
| Sertifikat ELSIMIL (SIGA mobile)              | kesehatan    | both      | online     | —        | —                  |
| Daftar Online (simkah4.kemenag.go.id)         | pendaftaran  | both      | online     | —        | —                  |
| Surat Izin Atasan (TNI/POLRI)                 | pendaftaran  | both      | mandiri    | —        | `military`         |

> Semua item per pasangan (`both`) kecuali vaksin TT (`cpw`). Kolom `handledAt` adalah pemetaan dari sheet dan keterangan di footer-nya; pengguna bisa mengubahnya per item.

---

## 10. Kriteria Selesai (Acceptance)

- [ ] Halaman `/app/administrasi` memuat 23 item default + 2 milestone, terkelompok sesuai §2.3. Branch: `fitur/sasa-administrator`.
- [ ] Tap checkbox mengubah status ke **Selesai**; menu memberi pilihan **Belum / Berproses / Selesai / Tidak berlaku**.
- [ ] CPP dan CPW punya status terpisah; item `cpw`-only menampilkan "—" di kolom CPP.
- [ ] Profil Administrasi (4 toggle) mengaktifkan/menonaktifkan item kondisional dan progress ikut berubah.
- [ ] Progress ring, bar CPP/CPW, dan chip hitungan konsisten dengan rumus §8.
- [ ] Kartu **"Siap daftar KUA"** berubah saat semua sel berlaku Selesai.
- [ ] Filter status, filter pihak, dan pencarian bekerja bersamaan.
- [ ] Item custom bisa ditambah, diubah, dihapus; item default tidak bisa dihapus (hanya ditandai Tidak berlaku).
- [ ] Layout card di 360px dan tabel di 1440px, tanpa scroll horizontal di mobile.
- [ ] Navigasi keyboard penuh; status tidak hanya dibedakan oleh warna; tombol ≥ 44px di mobile.
- [ ] Mengikuti design token di `src/app/globals.css` (blush / butter / sage / lilac + ink): Belum = netral, Berproses = butter, Selesai = sage.

---

## 11. Keputusan

| Topik                         | Keputusan                                                                                          |
| ----------------------------- | -------------------------------------------------------------------------------------------------- |
| Item per pasangan             | Semua item dihitung per pasangan (CPP & CPW), kecuali vaksin TT yang hanya CPW.                    |
| "Berproses" di progress       | Dihitung 0. Hanya "Selesai" yang menambah progress.                                                |
| Cakupan dokumen               | Versi KUA (akad) saja untuk rilis ini. Versi pemberkatan / catatan sipil ditunda.                  |
| Lampiran foto/scan            | P2, menunggu keputusan backend & storage di SPEC §12.                                              |
| Tenggat default KUA           | 10 hari kerja sebelum akad, bisa diedit pengguna. Teks UI menyarankan cek ke KUA setempat.         |
| PIC                           | Hanya nama, sesuai SPEC §2. Tidak ada pengingat ke PIC. Sebelum modul Pengaturan (daftar PIC) ada, kolom PIC berupa teks bebas; nanti diganti pilihan dari daftar PIC. |
| Nama branch                   | `fitur/sasa-administrator` dipakai untuk M6 Administrasi (sama dengan `fitur/administrasi` di SPEC §11). |
